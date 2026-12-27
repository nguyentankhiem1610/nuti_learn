"""Chạy máy chủ dịch trên Modal để không cần bật máy tính. Cách làm từng bước nằm trong README.md.

Triển khai: python -m modal deploy server/modal_app.py
Chạy trên máy thì vẫn dùng start.bat, không cần tệp này.
"""
import json
import os
import subprocess
import sys
import tarfile
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

import modal

HERE = Path(__file__).parent
MODEL = '/models/nuti-translate-q4_k_m.gguf'
LLAMA = '/app/llama-server'
CACHE = Path('/tmp/cuda-cache')
SAVED_CACHE = Path('/models/cuda-cache.tar')
PARALLEL = 4  # số đoạn dịch cùng lúc, mỗi đoạn có 8192 token

image = (
    # llama.cpp b13728 bản CUDA. Ghim đúng bản để lần triển khai sau không tự đổi.
    modal.Image.from_registry(
        'ghcr.io/ggml-org/llama.cpp@sha256:e338e717d16dca5cfcfc65164fa480004429a414af71eff50e3acab935da4274',
        add_python='3.12',
    )
    .entrypoint([])
    .env({'NUTI_PARALLEL': str(PARALLEL), 'CUDA_CACHE_PATH': CACHE.as_posix(), 'CUDA_CACHE_MAXSIZE': str(1024 ** 3)})
)
if modal.is_local():
    # Thư viện nhận dạng chữ dùng OpenCV, cần hai gói hệ thống này.
    image = image.apt_install('libgl1', 'libglib2.0-0')
    image = image.pip_install_from_requirements(str(HERE / 'requirements.txt'))
    for name in ('app.py', 'engine.py', 'ocr.py', 'pdf.py', 'word.py'):
        image = image.add_local_file(HERE / name, f'/root/server/{name}')
    image = image.add_local_dir(HERE / 'fonts', '/root/server/fonts')

app = modal.App('nuti')
models = modal.Volume.from_name('nuti-models', create_if_missing=True)


def start_model(model=MODEL, llama=LLAMA, port=8080, wait=240):
    """Mở llama-server và đợi đến khi mô hình sẵn sàng. Cổng này chỉ nghe trong máy."""
    if not os.path.exists(model):
        raise RuntimeError(f'Chưa có mô hình {model}. Hãy tải lên bằng lệnh modal volume put trong README.md.')
    process = subprocess.Popen([llama, '-m', str(model), '--jinja', '-ngl', '99', '-c', str(8192 * PARALLEL), '-np', str(PARALLEL),
                                '-t', '4', '--host', '127.0.0.1', '--port', str(port)])
    deadline = time.time() + wait
    while time.time() < deadline:
        if process.poll() is not None:
            raise RuntimeError(f'llama-server dừng với mã {process.returncode}. Xem nhật ký phía trên.')
        try:
            with urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=2):
                return process
        except (urllib.error.URLError, OSError):
            time.sleep(0.1)
    process.kill()
    raise RuntimeError('Mô hình không sẵn sàng kịp.')


def cache_size():
    return sum(path.stat().st_size for path in CACHE.rglob('*') if path.is_file())


def load_cache():
    """Lấy lại mã GPU đã biên dịch ở lần bật trước. Thiếu nó, card T4 mất khoảng 2 phút để biên dịch lại."""
    CACHE.mkdir(parents=True, exist_ok=True)
    try:
        with tarfile.open(SAVED_CACHE) as archive:
            archive.extractall(CACHE, filter='data')
    except (OSError, tarfile.TarError) as error:
        print('Chưa có mã GPU đã lưu, lần bật này sẽ lâu hơn:', error)
    return cache_size()


def save_cache():
    temporary = SAVED_CACHE.with_suffix('.tmp')
    with tarfile.open(temporary, 'w') as archive:
        archive.add(CACHE, '.')
    os.replace(temporary, SAVED_CACHE)
    models.commit()


def warm_up(port=8080):
    """Dịch thử một câu, để câu đầu tiên của người dùng không phải chờ biên dịch."""
    body = {'messages': [{'role': 'user', 'content': 'Translate from English to Vietnamese.\n\nText:\nThe meeting has been moved to Monday.'}],
            'temperature': 0, 'max_tokens': 32, 'chat_template_kwargs': {'enable_thinking': False}}
    request = urllib.request.Request(f'http://127.0.0.1:{port}/v1/chat/completions', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(request, timeout=200) as response:
        response.read()


def load_server():
    if '/root/server' not in sys.path:
        sys.path.insert(0, '/root/server')
    from app import app as server
    return server


@app.cls(
    image=image,
    # Thử lần lượt từ trái sang. T4 rẻ nhất; hết T4 thì dùng A10. L4 hay hết máy, phải chờ nhiều phút.
    gpu=['T4', 'A10', 'L4'],
    cpu=(1, 4),
    memory=4096,
    volumes={'/models': models},
    # Tệp đang dịch chỉ nằm trên một máy, nên không được chạy hai máy. Đây cũng là mức trần chi phí.
    max_containers=1,
    min_containers=0,
    scaledown_window=120,  # tắt sau 2 phút không ai dùng
    timeout=900,
    startup_timeout=300,
)
@modal.concurrent(max_inputs=50)
class Server:
    @modal.enter()
    def start(self):
        started = time.time()
        # Nạp thư viện của máy chủ trong lúc mô hình đang bật.
        threading.Thread(target=load_server, daemon=True).start()
        before = load_cache()
        self.process = start_model()
        warm_up()
        if cache_size() > before:
            save_cache()
        print(f'Máy dịch sẵn sàng sau {time.time() - started:.1f} giây.')

    @modal.exit()
    def stop(self):
        self.process.terminate()

    @modal.asgi_app(label='nuti-dich')
    def web(self):
        return load_server()
