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
WORD = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*")
DICTIONARY = ('You are an English-Vietnamese dictionary. Output only the most common Vietnamese meaning of the word. '
              'Always translate; never repeat the English word.')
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


def bare(text):
    """Bỏ mạo từ, giới từ và dấu câu để so hai cách viết của cùng một từ."""
    return re.sub(r'^(?:(?:to|for|the|an?)\s+)+', '', text.casefold().strip(' .!?"')).replace('-', '')


def matches(word, back):
    """Bản dịch ngược có quay về đúng từ ban đầu không, ví dụ "To the radio station" với "radio"."""
    word, back = bare(word), bare(back)
    return back in (word, f'{word}s', word.removesuffix('s')) or back.startswith(f'{word} ')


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

    def _ask(self, text, source, target, context, messages=None):
        key = (text, source, target, context, bool(messages))
        with self.lock:
            if key in self.cache:
                self.cache.move_to_end(key)
                return self.cache[key]
        try:
            response = self.client.post('/v1/chat/completions', json={
                'messages': messages or build_messages(text, source, target, context),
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

    def word(self, word):
        """Dịch một từ tiếng Anh đứng riêng.

        Mô hình học từ câu nên hay giữ nguyên hoặc dịch lệch từ đứng riêng. Hàm này thử vài cách hỏi
        và chỉ nhận cách mà khi dịch ngược lại ra đúng từ ban đầu.
        """
        def direct():
            return self._ask(word, 'en', 'vi', '')

        def dictionary():
            messages = [{'role': 'system', 'content': DICTIONARY}, {'role': 'user', 'content': f'Word: {word.lower()}'}]
            return self._ask(word.lower(), 'en', 'vi', '', messages).split(',')[0].strip()

        def as_verb():
            return re.sub(r'^(để|đến|tới)\s+', '', self._ask(f'to {word.lower()}', 'en', 'vi', ''), flags=re.IGNORECASE)

        def same_meaning(back):
            messages = [{'role': 'user', 'content': f'Is "{bare(back)}" a correct synonym of "{word.lower()}"? Answer yes or no.'}]
            return self._ask(f'{word.lower()} = {back}', 'en', 'vi', '', messages).casefold().startswith('yes')

        def keeps(result):
            return re.search(rf'(?<!\w){re.escape(word)}(?!\w)', result, re.IGNORECASE)

        def choose():
            found = []
            for attempt in (direct, dictionary, as_verb):
                try:
                    result = attempt()
                    if keeps(result):
                        continue
                    back = self._ask(result, 'vi', 'en', '')
                except BadTranslation:
                    continue
                if matches(word, back):
                    return result
                if len(result.split()) <= 5:
                    found.append((result, back))
            # Không cách nào ra đúng từ ban đầu thì nhận nghĩa gần. Tên riêng và từ mượn giữ nguyên.
            for result, back in found:
                try:
                    if same_meaning(back):
                        return result
                except BadTranslation:
                    continue
            if keeps(self._ask(word, 'en', 'vi', '')) or not found:
                return word
            return found[0][0]

        result = re.sub(r'^một\s+(?=\S)', '', choose(), flags=re.IGNORECASE)
        return result[:1].upper() + result[1:] if word[0].isupper() else result

    def text(self, text, source, target):
        """Dịch văn bản tự do, giữ nguyên cách xuống dòng."""
        core = text.strip()
        if source == 'en' and WORD.fullmatch(core):
            return text.replace(core, self.word(core))
        lines = re.split(r'(\r?\n)', text)
        results = self.many(lines[::2], source, target)
        if any(result is None for result in results):
            raise BadTranslation(text)
        lines[::2] = results
        return ''.join(lines)
