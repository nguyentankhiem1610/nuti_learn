"""Gọi mô hình dịch qua API kiểu OpenAI (llama-server) và chia văn bản thành đoạn vừa sức mô hình.

Lời nhắc ở đây phải trùng từng chữ với mẫu huấn luyện trong training/. Đổi một bên thì phải đổi cả hai.
"""
import os
import re
import threading
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor

import httpx

MODEL_URL = os.environ.get('NUTI_MODEL_URL', 'http://127.0.0.1:8080').rstrip('/')
PARALLEL = max(1, int(os.environ.get('NUTI_PARALLEL', '1')))
USE_CONTEXT = os.environ.get('NUTI_CONTEXT', '0') == '1'
MAX_SEGMENT = 1500
MAX_CONTEXT = 600

SYSTEM = 'You are a professional English-Vietnamese translator. Output only the translation.'
NAMES = {'en': 'English', 'vi': 'Vietnamese'}

SENTENCE_END = re.compile(r'(?<=[.!?…])["”’)]*\s+')
TAG = re.compile(r'</?\d+>')
SKIP = re.compile(r'(https?://|www\.)\S+|\S+@\S+\.\S+')


class ModelUnavailable(Exception):
    """Không gọi được mô hình. Cả yêu cầu phải dừng."""


class BadTranslation(Exception):
    """Mô hình trả về kết quả hỏng cho riêng một đoạn."""


class Cancelled(Exception):
    pass


def has_words(text):
    """Đoạn chỉ có số, ký hiệu, địa chỉ web hay email thì giữ nguyên."""
    return any(char.isalpha() for char in SKIP.sub('', text))


def build_messages(text, source, target, context=''):
    before = f'Context (do not translate):\n{context}\n\n' if context else ''
    user = f'Translate from {NAMES[source]} to {NAMES[target]}.\n\n{before}Text:\n{text}'
    return [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': user}]


def context_from(previous):
    """Tối đa 3 câu đứng ngay trước, không quá 600 ký tự."""
    sentences = [part.strip() for text in previous[-3:] for part in SENTENCE_END.split(text) if part.strip()]
    picked = []
    for sentence in reversed(sentences[-3:]):
        if len(' '.join([sentence, *picked])) > MAX_CONTEXT:
            break
        picked.insert(0, sentence)
    return ' '.join(picked)


def split_long(text, limit=MAX_SEGMENT):
    """Cắt ở cuối câu; câu dài hơn giới hạn thì cắt ở khoảng trắng."""
    parts, current = [], ''
    for sentence in SENTENCE_END.split(text):
        while len(sentence) > limit:
            cut = sentence.rfind(' ', 0, limit)
            cut = cut if cut > 0 else limit
            if current:
                parts.append(current)
                current = ''
            parts.append(sentence[:cut])
            sentence = sentence[cut:].lstrip()
        if current and len(current) + 1 + len(sentence) > limit:
            parts.append(current)
            current = sentence
        else:
            current = f'{current} {sentence}'.strip()
    return [*parts, current] if current else parts


class Translator:
    def __init__(self, url=MODEL_URL, transport=None, parallel=PARALLEL, use_context=USE_CONTEXT):
        self.client = httpx.Client(base_url=url, transport=transport, trust_env=False, timeout=httpx.Timeout(600, connect=5))
        self.pool = ThreadPoolExecutor(parallel)
        self.use_context = use_context
        self.cache = OrderedDict()
        self.lock = threading.Lock()

    def ready(self):
        try:
            return self.client.get('/health', timeout=3).status_code == 200
        except httpx.HTTPError:
            return False

    def _ask(self, text, source, target, context):
        key = (text, source, target, context)
        with self.lock:
            if key in self.cache:
                self.cache.move_to_end(key)
                return self.cache[key]
        try:
            response = self.client.post('/v1/chat/completions', json={
                'messages': build_messages(text, source, target, context),
                'temperature': 0,
                'max_tokens': 128 + len(text) * 2,
                'chat_template_kwargs': {'enable_thinking': False},
            })
            response.raise_for_status()
            choice = response.json()['choices'][0]
        except (httpx.HTTPError, KeyError, IndexError, ValueError) as error:
            raise ModelUnavailable(str(error)) from error
        result = (choice['message'].get('content') or '').strip()
        if choice.get('finish_reason') == 'length' or not result or '<think>' in result:
            raise BadTranslation(text)
        with self.lock:
            self.cache[key] = result
            if len(self.cache) > 5000:
                self.cache.popitem(last=False)
        return result

    def segment(self, text, source, target, previous=(), cancelled=None):
        """Dịch một đoạn, giữ khoảng trắng ở hai đầu."""
        core = text.strip()
        if not has_words(core):
            return text
        context = context_from(list(previous)) if self.use_context else ''
        pieces = [core] if len(core) <= MAX_SEGMENT else split_long(TAG.sub('', core))
        output = []
        for piece in pieces:
            if cancelled and cancelled():
                raise Cancelled
            output.append(self._ask(piece, source, target, context))
        start = len(text) - len(text.lstrip())
        return text[:start] + ' '.join(output) + text[start + len(core):]

    def many(self, texts, source, target, on_done=None, cancelled=None):
        """Dịch lần lượt các đoạn của một tài liệu. Đoạn hỏng trả về None."""
        def work(index):
            if cancelled and cancelled():
                raise Cancelled
            try:
                previous = [TAG.sub('', text) for text in texts[max(0, index - 3):index] if has_words(text)]
                return self.segment(texts[index], source, target, previous, cancelled)
            except BadTranslation:
                return None
            finally:
                if on_done:
                    on_done()

        futures = [self.pool.submit(work, index) for index in range(len(texts))]
        try:
            return [future.result() for future in futures]
        except BaseException:
            for future in futures:
                future.cancel()
            raise

    def text(self, text, source, target):
        """Dịch văn bản tự do, giữ nguyên cách xuống dòng."""
        lines = re.split(r'(\r?\n)', text)
        results = self.many(lines[::2], source, target)
        if any(result is None for result in results):
            raise BadTranslation(text)
        lines[::2] = results
        return ''.join(lines)
