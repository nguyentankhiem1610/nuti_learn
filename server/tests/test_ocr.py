import base64
import io
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parents[1]))
import app as server  # noqa: E402
from ocr import join_lines  # noqa: E402

FONT = next((Path(__file__).parents[1] / 'fonts').glob('*.ttf'))


def photo(*lines, orientation=None):
    image = Image.new('RGB', (1600, 900), (235, 230, 220))
    draw = ImageDraw.Draw(image)
    for index, line in enumerate(lines):
        draw.text((100, 150 + index * 200), line, fill=(30, 30, 30), font=ImageFont.truetype(str(FONT), 80))
    exif = Image.Exif()
    if orientation:
        image = image.rotate(90, expand=True)
        exif[0x0112] = orientation
    buffer = io.BytesIO()
    image.save(buffer, 'JPEG', exif=exif)
    return base64.b64encode(buffer.getvalue()).decode()


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(server, 'API_URL', 'off')
    return TestClient(server.app)


@pytest.mark.parametrize('orientation', [None, 6])
def test_reads_text_in_order(client, orientation):
    response = client.post('/ocr', json={'image': photo('Please keep off the grass.', 'Open daily', orientation=orientation)})
    assert response.json() == {'text': 'Please keep off the grass.\nOpen daily'}


def test_photo_without_text(client):
    assert client.post('/ocr', json={'image': photo()}).json() == {'text': ''}


@pytest.mark.parametrize('image', ['not an image', 'data:image/png;base64,AAAA', '!'])
def test_bad_image_gives_clear_error(client, image):
    response = client.post('/ocr', json={'image': image})
    assert response.status_code == 422
    assert 'Không mở được ảnh' in response.json()['detail']


def test_ocr_needs_login(client, monkeypatch):
    monkeypatch.setattr(server, 'API_URL', 'https://nuti.test')
    assert client.post('/ocr', json={'image': 'x'}).status_code == 401


def test_wrapped_sentence_is_joined_but_list_is_kept():
    wrapped = [(100, 100, 900, 140, 'The library is closed on Sunday and'), (100, 150, 600, 190, 'on public holidays.')]
    assert join_lines(wrapped) == 'The library is closed on Sunday and on public holidays.'
    menu = [(100, 100, 500, 140, 'Grilled salmon'), (100, 150, 480, 190, 'Tomato soup')]
    assert join_lines(menu) == 'Grilled salmon\nTomato soup'
