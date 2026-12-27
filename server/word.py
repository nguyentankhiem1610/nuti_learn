"""Dịch tệp .docx bằng cách thay chữ ngay trong tệp gốc, nên bảng, ảnh và kiểu trang được giữ nguyên."""
import copy
import re
import zipfile

from lxml import etree

from engine import MAX_SEGMENT, TAG, has_words

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
SPACE = '{http://www.w3.org/XML/1998/namespace}space'
PARTS = re.compile(r'word/(document|header\d*|footer\d*|footnotes|endnotes)\.xml')
MAX_UNPACKED = 300 * 1024 * 1024

# Gặp các phần tử này thì đoạn dịch dừng lại, ví dụ hai bên dấu tab trong mục lục.
BREAKS = {W + name for name in ('tab', 'ptab', 'br', 'cr', 'drawing', 'pict', 'object')}
# Các phần tử này nằm giữa câu và phải đứng yên, nên chữ hai bên không được gộp vào nhau.
ANCHORS = {W + name for name in ('footnoteReference', 'endnoteReference', 'fldChar')}
IGNORED_FORMAT = {W + name for name in ('lang', 'noProof', 'szCs', 'bCs', 'iCs')}
TAGGED = re.compile(r'<(\d+)>(.*?)</\1>', re.S)


class Unreadable(Exception):
    """Tệp không đọc được; nội dung lỗi hiện cho người dùng."""


def owner(node):
    while node is not None and node.tag != W + 'p':
        node = node.getparent()
    return node


def format_of(run):
    properties = run.find(W + 'rPr')
    if properties is None:
        return ()
    return tuple(sorted(etree.tostring(item, method='c14n') for item in properties if item.tag not in IGNORED_FORMAT))


class Group:
    """Các nút chữ liền nhau có cùng định dạng."""

    def __init__(self, key, node):
        self.key, self.nodes = key, [node]

    @property
    def text(self):
        return ''.join(node.text or '' for node in self.nodes)

    def write(self, text):
        for node in self.nodes:
            node.text = ''
        self.nodes[0].text = text
        self.nodes[0].set(SPACE, 'preserve')


def segments(paragraph):
    """Chia đoạn văn thành các phần cần dịch, mỗi phần là danh sách Group."""
    result, groups, epoch = [], [], 0
    for node in paragraph.iter():
        if node is paragraph or not isinstance(node.tag, str) or owner(node.getparent()) is not paragraph:
            continue
        run = node.getparent()
        if node.tag in BREAKS and run.tag == W + 'r':
            result.append(groups)
            groups = []
        elif node.tag in ANCHORS:
            epoch += 1
        elif node.tag == W + 't' and node.text and run.tag == W + 'r':
            key = (run.getparent(), format_of(run), epoch)
            if groups and (groups[-1].key == key or (not node.text.strip() and groups[-1].key[2] == epoch)):
                groups[-1].nodes.append(node)
            else:
                groups.append(Group(key, node))
    return [item for item in [*result, groups] if has_words(''.join(group.text for group in item))]


class Segment:
    def __init__(self, groups):
        self.groups = groups
        plain = ''.join(group.text for group in groups)
        weight = {}
        for group in groups:
            weight[group.key[:2]] = weight.get(group.key[:2], 0) + len(group.text)
        self.base = max(weight, key=weight.get)
        self.tagged = [group for group in groups if group.key[:2] != self.base]
        # Chữ thường bị chú thích cuối trang tách ra cũng cần thẻ để không trôi vị trí.
        for before, group in zip(groups, groups[1:]):
            if group.key[:2] == self.base and before.key[:2] == self.base:
                self.tagged.append(group)
        self.tagged = [group for group in groups if group in self.tagged]
        if TAG.search(plain) or len(plain) > MAX_SEGMENT - 200 or len(self.tagged) > 12:
            self.tagged = []
        self.source = ''.join(self.wrap(group) for group in groups)

    def wrap(self, group):
        if group not in self.tagged:
            return group.text
        text, number = group.text, self.tagged.index(group) + 1
        core = text.strip()
        if not core:
            return text
        start = text.index(core)
        return f'{text[:start]}<{number}>{core}</{number}>{text[start + len(core):]}'

    def apply(self, translated):
        if len(self.groups) == 1:
            self.groups[0].write(TAG.sub('', translated))
        elif not self._apply_tagged(translated):
            self._apply_plain(TAG.sub('', translated))

    def _apply_plain(self, text):
        target = max((group for group in self.groups if group.key[:2] == self.base), key=lambda group: len(group.text))
        for group in self.groups:
            group.write(text if group is target else '')

    def _apply_tagged(self, translated):
        """Đặt lại từng phần có thẻ vào đúng chỗ. Trả về False nếu mô hình làm mất hoặc đảo thẻ."""
        expected = [index for index, group in enumerate(self.tagged, 1) if group.text.strip()]
        found = [int(number) for number, _ in TAGGED.findall(translated)]
        rest = TAGGED.sub('\0', translated)
        if not expected or found != expected or TAG.search(rest) or any(TAG.search(text) for _, text in TAGGED.findall(translated)):
            return False
        between = rest.split('\0')
        marks = [self.tagged[number - 1] for number in expected]
        slots = [[] for _ in between]
        slot = 0
        for group in self.groups:
            if group in marks:
                slot += 1
            else:
                slots[slot].append(group)
        sample = next((group for group in self.groups if group.key[:2] == self.base), None)
        if sample is None:
            return False
        # Tạo sẵn chỗ cho phần chữ thường khi trật tự từ thay đổi làm nó xuất hiện ở vị trí mới.
        for index, text in enumerate(between):
            if text and not slots[index]:
                slots[index].append(self._insert(sample, marks, index))
        for text, groups in zip(between, slots):
            for position, group in enumerate(groups):
                group.write(text if position == 0 else '')
        for (_, text), group in zip(TAGGED.findall(translated), marks):
            group.write(text)
        return True

    @staticmethod
    def _insert(sample, marks, index):
        run = etree.Element(W + 'r')
        properties = sample.nodes[0].getparent().find(W + 'rPr')
        if properties is not None:
            run.append(copy.deepcopy(properties))
        node = etree.SubElement(run, W + 't')
        after = index == len(marks)
        place = (marks[index - 1].nodes[-1] if after else marks[index].nodes[0]).getparent()
        while place.getparent().tag != W + 'p':
            place = place.getparent()
        place.addnext(run) if after else place.addprevious(run)
        return Group(sample.key, node)


def translate_docx(source, target, translate):
    """`translate` nhận danh sách đoạn, trả về danh sách cùng độ dài, None là đoạn chưa dịch được."""
    try:
        archive = zipfile.ZipFile(source)
        if sum(item.file_size for item in archive.infolist()) > MAX_UNPACKED:
            raise Unreadable('Tệp Word quá lớn sau khi giải nén.')
        parser = etree.XMLParser(resolve_entities=False, no_network=True, huge_tree=False)
        trees = {name: etree.fromstring(archive.read(name), parser) for name in archive.namelist() if PARTS.fullmatch(name)}
    except (zipfile.BadZipFile, etree.XMLSyntaxError, RuntimeError) as error:
        raise Unreadable('Tệp Word bị hỏng hoặc có mật khẩu.') from error
    if 'word/document.xml' not in trees:
        raise Unreadable('Đây không phải tệp Word hợp lệ.')

    with archive:
        items = [Segment(groups) for tree in trees.values() for paragraph in tree.iter(W + 'p') for groups in segments(paragraph)]
        if not items:
            raise Unreadable('Tệp không có chữ để dịch. Chữ nằm trong ảnh chưa được hỗ trợ.')
        results = translate([item.source for item in items])
        for item, result in zip(items, results):
            if result is not None:
                item.apply(result)
        with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as output:
            for info in archive.infolist():
                data = archive.read(info.filename)
                if info.filename in trees:
                    data = etree.tostring(trees[info.filename], xml_declaration=True, encoding='UTF-8', standalone=True)
                output.writestr(info, data)
    return sum(result is None for result in results)
