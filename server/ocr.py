"""Nhận dạng chữ trong ảnh bằng RapidOCR. Mô hình nằm sẵn trong thư viện và chạy bằng CPU."""
import base64
import binascii
import io
import threading

from PIL import Image, ImageOps

MAX_SIDE = 2000
MAX_PIXELS = 60_000_000
_lock = threading.Lock()
_reader = None


class BadImage(Exception):
    pass


class OcrUnavailable(Exception):
    pass


def open_image(encoded):
    try:
        image = Image.open(io.BytesIO(base64.b64decode(encoded.split(',', 1)[-1])))
        if image.width * image.height > MAX_PIXELS:
            raise BadImage('Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn.')
        image.draft('RGB', (MAX_SIDE, MAX_SIDE))
        # Điện thoại thường lưu ảnh nằm ngang kèm hướng xoay, nên phải xoay lại trước khi đọc.
        image = ImageOps.exif_transpose(image).convert('RGB')
    except (binascii.Error, OSError, ValueError, Image.DecompressionBombError) as error:
        raise BadImage('Không mở được ảnh này. Hãy thử ảnh khác.') from error
    image.thumbnail((MAX_SIDE, MAX_SIDE))
    return image


def join_lines(lines):
    """Nối các dòng của cùng một đoạn văn để dịch trọn câu. Mỗi dòng là (trái, trên, phải, dưới, chữ)."""
    paragraphs = []
    for line in lines:
        left, top, right, bottom, text = line
        if paragraphs:
            block = paragraphs[-1]
            previous = block[-1]
            height = previous[3] - previous[1]
            width = max(item[2] for item in block) - min(item[0] for item in block)
            close = -0.5 * height < top - previous[3] < 0.8 * height and top > previous[1] + 0.5 * height
            same_size = 0.7 < (bottom - top) / max(height, 1) < 1.4
            aligned = abs(left - previous[0]) < 1.5 * height
            # Dòng trước chạy gần hết chiều rộng và dòng sau bắt đầu bằng chữ thường thì là một câu bị ngắt.
            wrapped = previous[2] - previous[0] > 0.7 * max(width, right - left) and text[:1].islower()
            if close and same_size and aligned and wrapped:
                block.append(line)
                continue
        paragraphs.append([line])
    return '\n'.join(' '.join(item[4] for item in block) for block in paragraphs)


def read_text(encoded):
    global _reader
    image = open_image(encoded)
    with _lock:
        if _reader is None:
            try:
                from rapidocr_onnxruntime import RapidOCR
            except ImportError as error:
                raise OcrUnavailable from error
            _reader = RapidOCR()
        import numpy
        found, _ = _reader(numpy.asarray(image)[:, :, ::-1])
    lines = []
    for box, text, _score in found or []:
        if text.strip():
            xs, ys = [point[0] for point in box], [point[1] for point in box]
            lines.append((min(xs), min(ys), max(xs), max(ys), text.strip()))
    return join_lines(lines)
