"""Máy chủ dịch của Nuti: dịch văn bản và dịch tệp PDF, Word, văn bản thuần."""
import os
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal
from urllib.parse import quote, unquote

import httpx
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from engine import BadTranslation, Cancelled, ModelUnavailable, Translator
from ocr import BadImage, OcrUnavailable, read_text
from pdf import translate_pdf
from word import Unreadable, translate_docx

MAX_MB = int(os.environ.get('NUTI_MAX_MB', '20'))
MAX_PAGES = int(os.environ.get('NUTI_MAX_PAGES', '100'))
MAX_ACTIVE = 3
KEEP_SECONDS = 3600
ORIGINS = [item.strip() for item in os.environ.get('NUTI_ORIGINS', 'https://nutilearn.vercel.app,http://localhost:5173,http://127.0.0.1:5173').split(',') if item.strip()]
# API của Nuti, dùng để kiểm tra đăng nhập. Đặt NUTI_API_URL=off để bỏ kiểm tra khi thử một mình trên máy.
API_URL = os.environ.get('NUTI_API_URL', 'https://nutilearn.vercel.app').strip().rstrip('/')
MAX_BODY = (MAX_MB + 1) * 1024 * 1024

TYPES = {
    '.pdf': 'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain; charset=utf-8',
}
BUSY = 'Mô hình dịch chưa chạy hoặc đang quá tải. Hãy thử lại sau ít phút.'
Language = Literal['en', 'vi']

translator = Translator()
folder = Path(tempfile.mkdtemp(prefix='nuti-'))
worker = ThreadPoolExecutor(1)
jobs, jobs_lock = {}, threading.Lock()
sessions = {}


@asynccontextmanager
async def lifespan(_):
    yield
    for job in list(jobs.values()):
        job['cancelled'] = True
    worker.shutdown(wait=False, cancel_futures=True)
    shutil.rmtree(folder, ignore_errors=True)


class BodyLimit:
    """Dừng nhận khi nội dung gửi lên quá lớn, vì tệp được đọc trước khi kiểm tra đăng nhập."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        received = 0

        async def limited():
            nonlocal received
            message = await receive()
            received += len(message.get('body', b''))
            if received > MAX_BODY:
                raise HTTPException(413, f'Tệp quá lớn. Kích thước tối đa là {MAX_MB} MB.')
            return message

        await self.app(scope, limited if scope['type'] == 'http' else receive, send)


app = FastAPI(title='Nuti dịch', lifespan=lifespan)
app.add_middleware(BodyLimit)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=['*'], allow_headers=['*'])


def current_user(authorization: str = Header('')):
    """Chỉ nhận người đã đăng nhập Nuti: hỏi API của Nuti xem token còn dùng được không."""
    if API_URL == 'off':
        return 'local'
    if not authorization.startswith('Bearer '):
        raise HTTPException(401, 'Hãy đăng nhập để dùng dịch thuật.')
    known = sessions.get(authorization)
    if known and known[1] > time.time():
        return known[0]
    try:
        response = httpx.get(f'{API_URL}/api/auth/me', headers={'Authorization': authorization}, timeout=15)
    except httpx.HTTPError as error:
        raise HTTPException(503, 'Chưa kiểm tra được tài khoản. Hãy thử lại.') from error
    if response.status_code in (401, 403):
        raise HTTPException(401, 'Hãy đăng nhập lại để dùng dịch thuật.')
    try:
        user = response.raise_for_status().json()['user']['id']
    except (httpx.HTTPStatusError, ValueError, KeyError, TypeError) as error:
        raise HTTPException(503, 'Chưa kiểm tra được tài khoản. Hãy thử lại.') from error
    if len(sessions) > 1000:
        sessions.clear()
    sessions[authorization] = (user, time.time() + 300)
    return user


class TextRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    source: Language = Field(alias='from')
    target: Language = Field(alias='to')


def check_pair(source, target):
    if source == target:
        raise HTTPException(422, 'Hãy chọn hai ngôn ngữ khác nhau.')


@app.get('/health')
def health():
    return {'model': translator.ready()}


@app.post('/translate')
def translate_text(body: TextRequest, _: str = Depends(current_user)):
    check_pair(body.source, body.target)
    try:
        return {'text': translator.text(body.text, body.source, body.target)}
    except ModelUnavailable as error:
        raise HTTPException(503, BUSY) from error
    except BadTranslation as error:
        raise HTTPException(502, 'Mô hình chưa dịch được đoạn này. Hãy thử chia nhỏ văn bản.') from error


class ImageRequest(BaseModel):
    image: str = Field(min_length=1)


@app.post('/ocr')
def recognize_text(body: ImageRequest, _: str = Depends(current_user)):
    try:
        return {'text': read_text(body.image)}
    except BadImage as error:
        raise HTTPException(422, str(error)) from error
    except OcrUnavailable as error:
        raise HTTPException(503, 'Máy chủ chưa cài phần nhận dạng chữ trong ảnh.') from error


def convert_doc(path):
    """Tệp .doc đời cũ cần LibreOffice để chuyển sang .docx."""
    program = shutil.which('soffice') or next((item for item in (
        r'C:\Program Files\LibreOffice\program\soffice.exe', '/Applications/LibreOffice.app/Contents/MacOS/soffice') if Path(item).exists()), None)
    if not program:
        raise Unreadable('Máy chủ chưa cài LibreOffice nên chưa mở được tệp .doc. Hãy lưu tệp thành .docx rồi thử lại.')
    try:
        subprocess.run([program, f'-env:UserInstallation={(path.parent / "office").as_uri()}', '--headless', '--convert-to', 'docx', '--outdir', str(path.parent / 'converted'), str(path)],
                       timeout=180, check=True, capture_output=True)
    except subprocess.SubprocessError as error:
        raise Unreadable('Không chuyển được tệp .doc. Hãy lưu tệp thành .docx rồi thử lại.') from error
    result = path.parent / 'converted' / f'{path.stem}.docx'
    if not result.exists():
        raise Unreadable('Không chuyển được tệp .doc. Hãy lưu tệp thành .docx rồi thử lại.')
    return result


def translate_plain(source, target, translate):
    data = source.read_bytes()
    for encoding in ('utf-8-sig', 'utf-16' if data[:2] in (b'\xff\xfe', b'\xfe\xff') else 'cp1258'):
        try:
            lines = data.decode(encoding).splitlines()
            break
        except UnicodeDecodeError:
            continue
    else:
        raise Unreadable('Không đọc được bảng mã của tệp. Hãy lưu tệp dạng UTF-8.')
    if not any(line.strip() for line in lines):
        raise Unreadable('Tệp không có chữ để dịch.')
    results = translate(lines)
    target.write_text('\n'.join(line if result is None else result for line, result in zip(lines, results)), encoding='utf-8')
    return sum(result is None for result in results)


def run_job(job):
    def advance():
        with jobs_lock:
            job['done'] += 1

    def translate(texts):
        job['total'] = len(texts)
        return translator.many(texts, job['source'], job['target'], advance, lambda: job['cancelled'])

    if job['cancelled']:
        return
    job['status'] = 'running'
    try:
        path = convert_doc(job['input']) if job['input'].suffix == '.doc' else job['input']
        if job['output'].suffix == '.pdf':
            job['skipped'], job['scanned'] = translate_pdf(path, job['output'], translate, MAX_PAGES)
        else:
            job['skipped'] = (translate_docx if job['output'].suffix == '.docx' else translate_plain)(path, job['output'], translate)
        job['status'] = 'done'
    except Cancelled:
        job['status'] = 'cancelled'
    except Unreadable as error:
        job['status'], job['error'] = 'error', str(error)
    except ModelUnavailable:
        job['status'], job['error'] = 'error', BUSY
    except Exception:  # giữ máy chủ chạy tiếp và ghi lại lỗi để sửa
        import logging
        logging.exception('Lỗi khi dịch tệp %s', job['id'])
        job['status'], job['error'] = 'error', 'Không dịch được tệp này. Hãy thử lưu tệp sang định dạng khác.'
    finally:
        job['input'].unlink(missing_ok=True)
        job['finished'] = time.time()


def drop(job):
    job['cancelled'] = True
    jobs.pop(job['id'], None)
    shutil.rmtree(job['input'].parent, ignore_errors=True)


def clean():
    for job in list(jobs.values()):
        if job['finished'] and time.time() - job['finished'] > KEEP_SECONDS:
            drop(job)


def view(job):
    return {key: job[key] for key in ('id', 'status', 'done', 'total', 'skipped', 'scanned', 'error', 'name')}


def find(job_id, user):
    job = jobs.get(job_id)
    if not job or job['user'] != user:
        raise HTTPException(404, 'Bản dịch không còn trên máy chủ. Hãy tải tệp lên lại.')
    return job


@app.post('/documents', status_code=202)
def upload(file: UploadFile = File(), source: Language = Form(alias='from'), target: Language = Form(alias='to'),
           name: str = Form(''), user: str = Depends(current_user)):
    check_pair(source, target)
    clean()
    original = Path(unquote(name or file.filename or '').replace('\\', '/')).name
    suffix = Path(original).suffix.lower()
    if suffix not in (*TYPES, '.doc'):
        raise HTTPException(415, 'Nuti dịch được tệp PDF, Word (.docx, .doc) và .txt.')
    data = file.file.read(MAX_MB * 1024 * 1024 + 1)
    if len(data) > MAX_MB * 1024 * 1024:
        raise HTTPException(413, f'Tệp quá lớn. Kích thước tối đa là {MAX_MB} MB.')
    if sum(job['user'] == user and not job['finished'] for job in jobs.values()) >= MAX_ACTIVE:
        raise HTTPException(429, f'Bạn đang dịch {MAX_ACTIVE} tệp. Hãy đợi một tệp xong rồi thử lại.')

    job_id = uuid.uuid4().hex
    place = folder / job_id
    place.mkdir()
    path = place / f'source{suffix}'
    path.write_bytes(data)
    output = place / f"result{'.docx' if suffix == '.doc' else suffix}"
    job = {
        'id': job_id, 'user': user, 'source': source, 'target': target, 'input': path, 'output': output,
        'name': f'{Path(original).stem} ({target}){output.suffix}', 'status': 'queued', 'done': 0, 'total': 0,
        'skipped': 0, 'scanned': 0, 'error': None, 'cancelled': False, 'finished': None,
    }
    jobs[job_id] = job
    worker.submit(run_job, job)
    return view(job)


@app.get('/documents/{job_id}')
def status(job_id: str, user: str = Depends(current_user)):
    return view(find(job_id, user))


@app.get('/documents/{job_id}/file')
def download(job_id: str, user: str = Depends(current_user)):
    job = find(job_id, user)
    if job['status'] != 'done':
        raise HTTPException(409, 'Tệp chưa dịch xong.')
    return FileResponse(job['output'], media_type=TYPES[job['output'].suffix],
                        headers={'Content-Disposition': f"attachment; filename*=UTF-8''{quote(job['name'])}"})


@app.delete('/documents/{job_id}', status_code=204)
def cancel(job_id: str, user: str = Depends(current_user)):
    drop(find(job_id, user))


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host=os.environ.get('NUTI_HOST', '127.0.0.1'), port=int(os.environ.get('NUTI_PORT', '8000')))
