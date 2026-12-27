"""Dịch tệp PDF: gỡ chữ gốc khỏi trang, giữ ảnh và đường kẻ, rồi đặt bản dịch vào đúng vùng cũ."""
import ctypes
import io
import re
import statistics
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path

import pypdf
import pypdfium2 as pdfium
import pypdfium2.raw as raw
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

from engine import has_words
from word import Unreadable

FONTS = Path(__file__).parent / 'fonts'
SERIF = re.compile(r'times|serif|roman|georgia|cambria|caladea|garamond|book|palatino|minion|cmr|cmbx|cmti', re.I)
SANS = re.compile(r'sans', re.I)
BULLET = re.compile(r'^([\uf000-\uf0ff•◦▪‣●○■□–—*-]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])$')
MIN_SCALE = 0.55
LEADING = 1.22

for family in ('NotoSans', 'NotoSerif'):
    for style in ('400Regular', '400Regular_Italic', '700Bold', '700Bold_Italic'):
        pdfmetrics.registerFont(TTFont(f'{family}-{style}', FONTS / f'{family}-{style}.ttf'))


@dataclass
class Style:
    size: float
    font: str
    color: tuple


@dataclass(eq=False)
class Word:
    text: str
    left: float
    bottom: float
    right: float
    top: float
    baseline: float
    style: Style
    objects: set = field(default_factory=set)


@dataclass(eq=False)
class Block:
    """Một đoạn văn: các dòng, mỗi dòng là danh sách Word."""
    lines: list

    @property
    def words(self):
        return [word for line in self.lines for word in line]

    @property
    def text(self):
        text = ''
        for line in self.lines:
            row = ' '.join(word.text for word in line)
            if text.endswith('-') and len(text) > 2 and text[-2].isalpha() and row[:1].islower():
                text = text[:-1] + row
            else:
                text = f'{text} {row}'.strip()
        return text

    @property
    def style(self):
        words = self.words
        size = statistics.median(word.style.size for word in words)
        common = {}
        for word in words:
            key = (word.style.font, word.style.color)
            common[key] = common.get(key, 0) + len(word.text)
        return Style(size, *max(common, key=common.get))

    left = property(lambda self: min(word.left for word in self.words))
    right = property(lambda self: max(word.right for word in self.words))
    top = property(lambda self: max(word.top for word in self.words))
    bottom = property(lambda self: min(word.bottom for word in self.words))


def pick_font(name, weight, italic):
    family = 'NotoSerif' if SERIF.search(name) and not SANS.search(name) else 'NotoSans'
    bold = weight >= 600 or re.search(r'bold|black|heavy|semibold|cmbx', name, re.I)
    slanted = italic or re.search(r'italic|oblique|cmti', name, re.I)
    return f"{family}-{'700Bold' if bold else '400Regular'}{'_Italic' if slanted else ''}"


def object_style(handle, cache):
    key = ctypes.addressof(handle.contents)
    if key not in cache:
        matrix, size = raw.FS_MATRIX(), ctypes.c_float()
        raw.FPDFPageObj_GetMatrix(handle, matrix)
        raw.FPDFTextObj_GetFontSize(handle, size)
        font = raw.FPDFTextObj_GetFont(handle)
        length = raw.FPDFFont_GetBaseFontName(font, None, 0)
        buffer = ctypes.create_string_buffer(max(length, 1))
        raw.FPDFFont_GetBaseFontName(font, buffer, length)
        name = buffer.value.decode('utf-8', 'replace')
        angle = ctypes.c_int()
        raw.FPDFFont_GetItalicAngle(font, angle)
        color = [ctypes.c_uint() for _ in range(4)]
        raw.FPDFPageObj_GetFillColor(handle, *color)
        cache[key] = (
            key, abs(size.value * (matrix.d or matrix.a)) or 10,
            pick_font(name, raw.FPDFFont_GetWeight(font), angle.value != 0),
            tuple(part.value / 255 for part in color[:3]),
            raw.FPDFTextObj_GetTextRenderMode(handle) == raw.FPDF_TEXTRENDERMODE_INVISIBLE,
            # Vùng nhìn của trang đã xoay thì chữ thẳng, nên so góc theo ma trận của chính chữ.
            abs(matrix.b) > 0.05 * abs(matrix.a or 1) or matrix.a < 0,
        )
    return cache[key]


def read_words(page):
    """Các từ nằm ngang trên trang. Chữ ẩn (lớp OCR) và chữ xoay được để nguyên."""
    text_page = page.get_textpage()
    cache, words, current = {}, [], None
    box, x, y = raw.FS_RECTF(), ctypes.c_double(), ctypes.c_double()
    left, right, bottom, top = (ctypes.c_double() for _ in range(4))
    for index in range(text_page.count_chars()):
        code = raw.FPDFText_GetUnicode(text_page, index)
        char = chr(code) if code else ''
        handle = raw.FPDFText_GetTextObject(text_page, index)
        if not char.strip() or not handle or raw.FPDFText_IsGenerated(text_page, index) == 1:
            if not (char == '\u0002' or (char and unicodedata.combining(char))):
                current = None
            continue
        key, size, font, color, hidden, turned = object_style(handle, cache)
        if hidden or turned:
            current = None
            continue
        raw.FPDFText_GetLooseCharBox(text_page, index, box)
        raw.FPDFText_GetCharBox(text_page, index, left, right, bottom, top)
        raw.FPDFText_GetCharOrigin(text_page, index, x, y)
        # Trong ngắt dòng có gạch nối, pdfium trả về U+0002 hoặc U+FFFE.
        char = '-' if code in (2, 0xFFFE) else char
        near = current and abs(current.baseline - y.value) < size * 0.5 and -size * 1.2 < box.left - current.right < size * 0.25
        if near:
            current.text += char
            current.right = max(current.right, box.right)
            current.top, current.bottom = max(current.top, box.top), min(current.bottom, box.bottom)
            current.objects.add(key)
        else:
            current = Word(char, box.left, box.bottom, box.right, box.top, y.value, Style(size, font, color), {key})
            words.append(current)
    text_page.close()
    for word in words:
        word.text = unicodedata.normalize('NFC', word.text)
    return words


def read_rules(page):
    """Cạnh ngang của đường kẻ và ô bảng, dạng (y, trái, phải), và các nét mảnh kèm khóa đối tượng."""
    rules, strokes = [], []
    for item in page.get_objects(filter=[raw.FPDF_PAGEOBJ_PATH], max_depth=3):
        left, bottom, right, top = item.get_bounds()
        if right - left > 8:
            rules += [(top, left, right), (bottom, left, right)]
        if right - left > 3 and top - bottom < 1.6:
            strokes.append((ctypes.addressof(item.raw.contents), (top + bottom) / 2, left, right))
    return rules, strokes


def underlines(block, strokes):
    """Gạch chân nằm sát dưới chữ và không dài hơn chữ. Bản dịch đổi chỗ các từ nên phải bỏ nét cũ."""
    found = set()
    for key, y, left, right in strokes:
        for line in block.lines:
            size = line[0].style.size
            if 0 < line[0].baseline - y < 0.25 * size and left > line[0].left - 1.5 and right < line[-1].right + 1.5:
                found.add(key)
    return found


def build_lines(words):
    rows = []
    for word in sorted(words, key=lambda item: -item.baseline):
        row = next((row for row in rows[-4:] if abs(row[0].baseline - word.baseline) < 0.3 * min(row[0].style.size, word.style.size)), None)
        if row:
            row.append(word)
        else:
            rows.append([word])
    lines = []
    for row in rows:
        row.sort(key=lambda item: item.left)
        line = [row[0]]
        for word in row[1:]:
            gap = word.left - line[-1].right
            bullet = len(line) == 1 and BULLET.match(line[0].text)
            if gap > 1.3 * word.style.size or (bullet and gap > 0.35 * word.style.size):
                lines.append(line)
                line = []
            line.append(word)
        lines.append(line)
    return lines


def build_blocks(lines, rules):
    """Ghép các dòng liền nhau trong cùng cột thành đoạn văn."""
    column_right = {}
    for line in lines:
        near = [other for other in lines if abs(other[0].left - line[0].left) < 40 and abs(other[0].baseline - line[0].baseline) < 160]
        column_right[id(line)] = max(other[-1].right for other in near)

    blocks = []
    for line in lines:
        first, size = line[0], line[0].style.size
        match = None
        for block in reversed(blocks[-12:]):
            last = block.lines[-1]
            before = last[0]
            drop = before.baseline - first.baseline
            left, right = min(word.left for word in block.words), max(word.right for word in block.words)
            if not 0.5 * size < drop < 1.9 * size or first.left > right or line[-1].right < left:
                continue
            if abs(before.style.size - size) > 0.12 * size or before.style.font != first.style.font and len(last) > 1 and last[-1].style.font != first.style.font:
                break
            if any(first.baseline + size * 0.2 < y < before.baseline and x0 < first.right and x1 > first.left for y, x0, x1 in rules):
                break
            if BULLET.match(first.text) and len(line) > 1:
                break
            limit = column_right[id(last)]
            wrapped = last[-1].right + size * 0.3 + (first.right - first.left) > limit
            flowing = first.text[:1].islower() and last[-1].text[-1:] not in '.!?:;'
            indented = first.left - left > 0.8 * size and len(block.lines) > 1 and not flowing
            if (wrapped or flowing) and not indented:
                match = block
            break
        if match:
            match.lines.append(line)
        else:
            blocks.append(Block([line]))
    return blocks


def wrap(text, font, size, width):
    lines, current = [], ''
    for word in text.split():
        candidate = f'{current} {word}'.strip()
        if current and pdfmetrics.stringWidth(candidate, font, size) > width:
            lines.append(current)
            current = word
        else:
            current = candidate
    return [*lines, current]


def draw_block(pen, block, text, blocks, page_box):
    """Viết bản dịch vào vùng cũ, mở rộng sang chỗ trống trước rồi mới thu nhỏ chữ."""
    style = block.style
    left, top, right, bottom = block.left, block.top, block.right, block.bottom
    others = [other for other in blocks if other is not block]
    page_left, page_bottom, page_right, _ = page_box
    margin = max(min((other.left for other in blocks), default=left) - page_left, 12)

    room_right = page_right - margin
    for other in others:
        if other.left >= right - 1 and other.top > bottom and other.bottom < top:
            room_right = min(room_right, other.left - style.size * 0.6)
    room_right = max(room_right, right)
    single = len(block.lines) == 1
    middle = (left + right) / 2
    page_middle = (page_left + page_right) / 2
    centered = abs(middle - page_middle) < 6 and left - page_left > margin + 20 and (
        single or max(line[0].left for line in block.lines) - left > 4)
    if centered:
        half = min(room_right - middle, middle - page_left - margin)
        width = max(2 * half, right - left)
    else:
        width = (room_right if single else right) - left
    width += 1

    room_bottom = page_bottom + 18
    for other in others:
        if other.top <= bottom + 1 and other.left < left + width and other.right > left:
            room_bottom = max(room_bottom, other.top)
    leading = LEADING
    if not single:
        gaps = [a[0].baseline - b[0].baseline for a, b in zip(block.lines, block.lines[1:])]
        leading = min(max(statistics.median(gaps) / style.size, 1.05), 1.9)

    first = block.lines[0][0].baseline
    size = style.size
    while True:
        lines = wrap(text, style.font, size, width)
        last = first - (len(lines) - 1) * size * leading
        widest = max(pdfmetrics.stringWidth(line, style.font, size) for line in lines)
        if (widest <= width and last - size * 0.25 >= min(room_bottom, bottom)) or size <= style.size * MIN_SCALE:
            break
        size *= 0.96
        leading = max(leading * 0.985, 1.05)

    pen.setFillColorRGB(*style.color)
    pen.setFont(style.font, size)
    for number, line in enumerate(lines):
        y = first - number * size * leading
        if centered:
            pen.drawCentredString(middle, y, line)
        else:
            pen.drawString(left, y, line)


def remove_objects(page, keys):
    """Gỡ các đối tượng chữ khỏi trang, kể cả chữ nằm trong khung lồng nhau. Trả về phần không gỡ được."""
    left = set(keys)

    def visit(count, get, remove):
        for index in reversed(range(count)):
            handle = get(index)
            if not handle:
                continue
            key = ctypes.addressof(handle.contents)
            if key in left:
                if remove(handle):
                    left.discard(key)
                    raw.FPDFPageObj_Destroy(handle)
            elif raw.FPDFPageObj_GetType(handle) == raw.FPDF_PAGEOBJ_FORM:
                visit(raw.FPDFFormObj_CountObjects(handle), lambda i, h=handle: raw.FPDFFormObj_GetObject(h, i),
                      lambda child, h=handle: raw.FPDFFormObj_RemoveObject(h, child))

    visit(raw.FPDFPage_CountObjects(page), lambda i: raw.FPDFPage_GetObject(page, i), lambda child: raw.FPDFPage_RemoveObject(page, child))
    raw.FPDFPage_GenerateContent(page)
    return left


def normalized(source):
    """Đưa trang xoay về nội dung thẳng để mọi tọa độ dùng chung một hệ."""
    try:
        reader = pypdf.PdfReader(source)
        if reader.is_encrypted and not reader.decrypt(''):
            raise Unreadable('Tệp PDF có mật khẩu. Hãy gỡ mật khẩu rồi thử lại.')
        writer = pypdf.PdfWriter(clone_from=reader)
        for page in writer.pages:
            if page.rotation:
                page.transfer_rotation_to_content()
        buffer = io.BytesIO()
        writer.write(buffer)
        return buffer.getvalue()
    except Unreadable:
        raise
    except Exception as error:  # pypdf ném nhiều loại lỗi khác nhau với tệp hỏng
        raise Unreadable('Tệp PDF bị hỏng hoặc không đọc được.') from error


def translate_pdf(source, target, translate, max_pages):
    try:
        document = pdfium.PdfDocument(normalized(source))
    except pdfium.PdfiumError as error:
        raise Unreadable('Tệp PDF bị hỏng hoặc không đọc được.') from error
    try:
        if len(document) > max_pages:
            raise Unreadable(f'Tệp có {len(document)} trang, tối đa là {max_pages} trang.')
        pages, scanned = [], 0
        for page in document:
            words = read_words(page)
            rules, strokes = read_rules(page)
            blocks = build_blocks(build_lines(words), rules)
            scanned += not any(has_words(block.text) for block in blocks) and any(
                item.type == raw.FPDF_PAGEOBJ_IMAGE for item in page.get_objects(max_depth=3))
            pages.append((page, blocks, strokes))
        todo = [block for _, blocks, _ in pages for block in blocks if has_words(block.text)]
        if not todo:
            raise Unreadable('PDF này không có chữ chọn được, có thể là bản scan. Hãy dùng tệp có chữ, vì Nuti chưa đọc được chữ trong ảnh.')
        results = dict(zip(map(id, todo), translate([block.text for block in todo])))

        overlay = io.BytesIO()
        pen = canvas.Canvas(overlay)
        for page, blocks, strokes in pages:
            box = page.get_mediabox()
            pen.setPageSize((box[2] - box[0], box[3] - box[1]))
            pen.translate(-box[0], -box[1])
            done = {id(block): results[id(block)] for block in blocks if results.get(id(block))}
            gone = {key for block in blocks if id(block) in done for word in block.words for key in word.objects}
            for block in blocks:
                if id(block) in done:
                    gone |= underlines(block, strokes)
            stuck = remove_objects(page, gone) if gone else set()
            for block in blocks:
                # Khối không dịch nhưng nằm chung đối tượng chữ với khối đã gỡ thì phải viết lại.
                if id(block) not in done and not any(word.objects & gone for word in block.words):
                    continue
                if any(word.objects & stuck for word in block.words):
                    pen.setFillColorRGB(1, 1, 1)
                    pen.rect(block.left, block.bottom, block.right - block.left, block.top - block.bottom, stroke=0, fill=1)
                draw_block(pen, block, done.get(id(block), block.text), blocks, page.get_cropbox())
            pen.showPage()
            page.close()
        pen.save()

        stripped = io.BytesIO()
        document.save(stripped)
    finally:
        document.close()

    writer = pypdf.PdfWriter(clone_from=pypdf.PdfReader(stripped))
    layer = pypdf.PdfReader(overlay)
    for page, extra in zip(writer.pages, layer.pages):
        x, y = float(page.mediabox.left), float(page.mediabox.bottom)
        page.merge_transformed_page(extra, pypdf.Transformation().translate(x, y))
    writer.compress_identical_objects()
    writer.write(target)
    return sum(result is None for result in results.values()), scanned
