import io
import sys
import time
import zipfile
from pathlib import Path

import httpx
import pypdfium2 as pdfium
import pytest
from docx import Document
from fastapi.testclient import TestClient
from reportlab.pdfgen import canvas

sys.path.insert(0, str(Path(__file__).parents[1]))
import app as server  # noqa: E402
from engine import MAX_SEGMENT, Translator, build_messages, context_from, split_long  # noqa: E402

WORDS = {'signed contract': 'hợp đồng đã ký', 'Hello': 'Xin chào', 'Steel shelves': 'Kệ thép'}


def fake_model(reply=None, status=200, finish='stop'):
    calls = []

    def handler(request):
        import json
        body = json.loads(request.content)
        calls.append(body)
        text = body['messages'][-1]['content'].split('Text:\n', 1)[-1]
        for source, target in WORDS.items():
            text = text.replace(source, target)
        content = reply(text) if reply else text
        return httpx.Response(status, json={'choices': [{'message': {'content': content}, 'finish_reason': finish}]})

    translator = Translator('http://model', httpx.MockTransport(handler), parallel=2, use_context=False)
    translator.calls = calls
    return translator


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(server, 'translator', fake_model())
    monkeypatch.setattr(server, 'API_URL', 'off')
    server.jobs.clear()
    return TestClient(server.app)


def send(client, filename, data, **fields):
    response = client.post('/documents', files={'file': (filename, data)}, data={'from': 'en', 'to': 'vi', **fields})
    if response.status_code != 202:
        return response.json()
    job = response.json()
    for _ in range(300):
        job = client.get(f"/documents/{job['id']}").json()
        if job['status'] in ('done', 'error'):
            return job
        time.sleep(0.05)
    raise AssertionError('Quá thời gian')


def save(document):
    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()


def test_prompt_matches_training():
    assert build_messages('Hi', 'en', 'vi', 'Before.')[1]['content'] == (
        'Translate from English to Vietnamese.\n\nContext (do not translate):\nBefore.\n\nText:\nHi')


def test_long_text_is_split_without_losing_words():
    text = ' '.join(f'Sentence number {index} is here.' for index in range(300))
    parts = split_long(text)
    assert max(map(len, parts)) <= MAX_SEGMENT
    assert ' '.join(parts) == text
    assert len(context_from([text])) <= 600


def test_text_keeps_line_breaks_and_skips_numbers(client):
    result = client.post('/translate', json={'text': 'Hello\n\n12/03/2027\nHello', 'from': 'en', 'to': 'vi'})
    assert result.json() == {'text': 'Xin chào\n\n12/03/2027\nXin chào'}
    assert all('12/03' not in call['messages'][1]['content'] for call in server.translator.calls)


def test_text_errors(client, monkeypatch):
    body = {'text': 'Hello', 'from': 'en', 'to': 'vi'}
    assert client.post('/translate', json={**body, 'to': 'en'}).status_code == 422
    monkeypatch.setattr(server, 'translator', fake_model(status=500))
    assert client.post('/translate', json=body).status_code == 503
    monkeypatch.setattr(server, 'translator', fake_model(finish='length'))
    assert client.post('/translate', json=body).status_code == 502


def word_model(answers):
    def handler(request):
        import json
        messages = json.loads(request.content)['messages']
        prompt = messages[-1]['content']
        text = prompt if len(messages) == 1 else prompt.split('Text:\n')[-1]
        return httpx.Response(200, json={'choices': [{'message': {'content': answers.get(text, text)}, 'finish_reason': 'stop'}]})
    return Translator('http://model', httpx.MockTransport(handler))


@pytest.mark.parametrize('word, answers, expected', [
    ('Server', {'Word: server': 'máy chủ', 'máy chủ': 'Server'}, 'Máy chủ'),
    ('Coffee', {'Coffee': 'Trà', 'Trà': 'Tea', 'Word: coffee': 'cà phê', 'cà phê': 'Coffee'}, 'Cà phê'),
    ('Pizza', {'Word: pizza': 'mì Ý', 'mì Ý': 'Italian noodles', 'to pizza': 'để pizza'}, 'Pizza'),
    ('sever', {'Word: sever': 'tách rời', 'tách rời': 'Separate', 'to sever': 'để sever',
               'Is "separate" a correct synonym of "sever"? Answer yes or no.': 'Yes'}, 'tách rời'),
])
def test_single_word_is_checked_by_translating_back(word, answers, expected):
    assert word_model(answers).text(f'{word}\n', 'en', 'vi') == f'{expected}\n'


def word_file():
    document = Document()
    paragraph = document.add_paragraph('Please send the ')
    paragraph.add_run('signed contract').bold = True
    paragraph.add_run(' today.')
    document.add_table(1, 2).rows[0].cells[0].text = 'Steel shelves'
    return save(document)


def test_word_keeps_formatting(client):
    job = send(client, 'x.docx', word_file(), name='Hợp đồng.docx')
    assert (job['status'], job['name']) == ('done', 'Hợp đồng (vi).docx')
    document = Document(io.BytesIO(client.get(f"/documents/{job['id']}/file").content))
    bold = [run.text for run in document.paragraphs[0].runs if run.bold]
    assert bold == ['hợp đồng đã ký']
    assert document.paragraphs[0].text == 'Please send the hợp đồng đã ký today.'
    assert document.tables[0].cell(0, 0).text == 'Kệ thép'


@pytest.mark.parametrize('reply, expected, bold', [
    (lambda text: '<1>Hợp đồng</1> hãy gửi hôm nay.', 'Hợp đồng hãy gửi hôm nay.', ['Hợp đồng']),
    (lambda text: 'Hãy gửi hợp đồng <1>hôm nay.', 'Hãy gửi hợp đồng hôm nay.', []),
])
def test_word_when_tags_move_or_break(client, monkeypatch, reply, expected, bold):
    monkeypatch.setattr(server, 'translator', fake_model(lambda text: reply(text) if '<1>' in text else text))
    job = send(client, 'x.docx', word_file())
    paragraph = Document(io.BytesIO(client.get(f"/documents/{job['id']}/file").content)).paragraphs[0]
    assert paragraph.text == expected
    assert [run.text for run in paragraph.runs if run.bold and run.text] == bold


def pdf_file(text):
    buffer = io.BytesIO()
    pen = canvas.Canvas(buffer)
    if text:
        pen.drawString(72, 700, text)
    pen.drawString(72, 650, '4,200')
    pen.save()
    return buffer.getvalue()


def test_pdf_replaces_text_and_keeps_numbers(client):
    job = send(client, 'a.pdf', pdf_file('Hello'))
    assert job['status'] == 'done'
    data = client.get(f"/documents/{job['id']}/file").content
    text = pdfium.PdfDocument(data)[0].get_textpage().get_text_range()
    assert 'Xin chào' in text and '4,200' in text and 'Hello' not in text


def test_bad_files_give_clear_errors(client):
    assert 'bản scan' in send(client, 'a.pdf', pdf_file(''))['error']
    assert 'bị hỏng' in send(client, 'a.pdf', b'not a pdf')['error']
    assert 'bị hỏng' in send(client, 'a.docx', b'not a zip')['error']
    buffer = io.BytesIO()
    zipfile.ZipFile(buffer, 'w').close()
    assert 'hợp lệ' in send(client, 'a.docx', buffer.getvalue())['error']
    assert '.docx' in send(client, 'a.exe', b'x')['detail']


def test_failed_segment_is_reported_not_hidden(client, monkeypatch):
    monkeypatch.setattr(server, 'translator', fake_model(lambda text: '' if 'Bad' in text else text))
    job = send(client, 'a.txt', 'Hello\nBad line'.encode())
    assert (job['status'], job['skipped']) == ('done', 1)
    assert client.get(f"/documents/{job['id']}/file").text == 'Xin chào\nBad line'


def test_model_down_stops_the_job(client, monkeypatch):
    monkeypatch.setattr(server, 'translator', fake_model(status=500))
    assert 'chưa chạy' in send(client, 'a.txt', b'Hello')['error']


def test_oversized_body_is_stopped(client, monkeypatch):
    monkeypatch.setattr(server, 'MAX_BODY', 1000)
    assert 'quá lớn' in send(client, 'a.txt', b'x' * 5000)['detail']


def test_vercel_origin_is_allowed(client):
    headers = {'Origin': 'https://nutilearn.vercel.app', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization,content-type'}
    response = client.options('/translate', headers=headers)
    assert (response.status_code, response.headers['access-control-allow-origin']) == (200, headers['Origin'])


def test_nuti_login_and_ownership(client, monkeypatch):
    monkeypatch.setattr(server, 'API_URL', 'https://nuti.test')
    server.sessions.clear()

    def user(url, headers, timeout):
        assert url == 'https://nuti.test/api/auth/me'
        token = headers['Authorization'].removeprefix('Bearer ')
        status = {'bad': 401, 'suspended': 403, 'broken': 500}.get(token, 200)
        return httpx.Response(status, json={'user': {'id': token}}, request=httpx.Request('GET', url))
    monkeypatch.setattr(server.httpx, 'get', user)
    for token, status in (('bad', 401), ('suspended', 401), ('broken', 503)):
        assert client.post('/translate', json={'text': 'Hello', 'from': 'en', 'to': 'vi'}, headers={'Authorization': f'Bearer {token}'}).status_code == status
    body = {'text': 'Hello', 'from': 'en', 'to': 'vi'}
    assert client.post('/translate', json=body).status_code == 401
    lan, minh = {'Authorization': 'Bearer lan'}, {'Authorization': 'Bearer minh'}
    assert client.post('/translate', json=body, headers=lan).status_code == 200
    job = client.post('/documents', files={'file': ('a.txt', b'Hello')}, data={'from': 'en', 'to': 'vi'}, headers=lan).json()
    assert client.get(f"/documents/{job['id']}", headers=minh).status_code == 404
    assert client.delete(f"/documents/{job['id']}", headers=lan).status_code == 204
