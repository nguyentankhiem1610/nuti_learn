// Vẽ lại ảnh cho Part 1 của khóa TOEIC vào apps/web/public/toeic. Chạy: node scripts/toeic-images.mjs [mã ảnh...]
// Ảnh do Nuti tự vẽ nên không vướng bản quyền. Cần Microsoft Edge hoặc Chrome (đặt BROWSER_PATH nếu máy cài chỗ khác).
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const W = 960
const H = 640
const SKIN = ['#f2c9a5', '#d9a074', '#8d5a3b', '#f6d7bd']

// Hình cơ bản
const rect = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`
const ellipse = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`
const line = (points, color, width) => `<polyline points="${points.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const poly = (points, fill) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" fill="${fill}"/>`
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`
const label = (x, y, value, size = 22, fill = '#fff') => `<text x="${x}" y="${y}" font-family="Arial" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle">${value}</text>`
const many = (count, draw) => Array.from({ length: count }, (_, index) => draw(index)).join('')

/**
 * Người. (x, y) là hông. face: -1 nhìn trái, 0 nhìn thẳng, 1 nhìn phải, 2 quay lưng.
 * back, front là hai tay, mỗi tay [khuỷu, bàn tay] tính từ vai. legs là hai chân, mỗi chân [gối, bàn chân] tính từ hông.
 */
function person({ x, y = 390, s = 1, face = 0, skin = SKIN[0], hair = '#3b2a20', style = 'short', top = '#3b6fd4', bottom = '#2f3b52', shoes = '#23262e', lean = 0, back = [[-22, 58], [-20, 112]], front = [[22, 58], [20, 112]], legs = [[[-14, 80], [-16, 163]], [[14, 80], [16, 163]]], over = '', hat = '', sleeve = top, held = '' }) {
  const sx = lean
  const sy = -122
  const hx = lean * 1.25 + (face === 2 ? 0 : face * 5)
  const hy = sy - 58
  const arm = ([elbow, hand], side) => {
    const from = [sx + side * 30, sy + 14]
    const e = [sx + side * 30 + elbow[0], sy + 14 + elbow[1]]
    const h = [sx + side * 30 + hand[0], sy + 14 + hand[1]]
    return line([from, e, h], sleeve, 25) + circle(h[0], h[1], 14, skin)
  }
  const leg = ([knee, foot], side) => line([[side * 14, 0], [side * 14 + knee[0], knee[1]], [side * 14 + foot[0], foot[1]]], bottom, 31)
    + ellipse(side * 14 + foot[0] + (face === 1 ? 8 : face === -1 ? -8 : 0), foot[1] + 10, 24, 11, shoes)
  const eyes = face === 2 ? '' : face === 0
    ? circle(hx - 12, hy - 1, 3.6, '#23262e') + circle(hx + 12, hy - 1, 3.6, '#23262e') + path(`M${hx - 9} ${hy + 14} q9 8 18 0`, 'none', 'stroke="#9a4b3c" stroke-width="3" stroke-linecap="round"')
    : circle(hx + face * 9, hy - 1, 3.6, '#23262e') + circle(hx + face * 24, hy - 1, 3.4, '#23262e') + path(`M${hx + face * 8} ${hy + 14} q${face * 7} 6 ${face * 14} 0`, 'none', 'stroke="#9a4b3c" stroke-width="3" stroke-linecap="round"')
  const longHair = style === 'long' ? path(`M${hx - 38} ${hy - 6} q-6 60 6 78 h64 q12 -18 6 -78 z`, hair) : ''
  const cap = face === 2
    ? circle(hx, hy, 37, hair)
    : path(`M${hx - 37} ${hy + (face === 1 ? 14 : -4)} A37 37 0 0 1 ${hx + 37} ${hy + (face === -1 ? 14 : -4)} Q${hx + 20 + face * 6} ${hy - 20} ${hx + face * 12} ${hy - 18} Q${hx - 20 + face * 6} ${hy - 18} ${hx - 37} ${hy + (face === 1 ? 14 : -4)} Z`, hair)
  const bun = style === 'bun' ? circle(hx - face * 22, hy - 38, 17, hair) : ''
  return `<g transform="translate(${x} ${y}) scale(${s})">${longHair}${arm(back, -1)}${leg(legs[0], -1)}${leg(legs[1], 1)}`
    + path(`M${sx - 40} ${sy + 22} Q${sx - 40} ${sy} ${sx - 18} ${sy} H${sx + 18} Q${sx + 40} ${sy} ${sx + 40} ${sy + 22} L34 8 Q0 20 -34 8 Z`, top)
    + over + rect(sx - 11 + lean * 0.1, sy - 24, 22, 32, skin, 9) + bun + circle(hx, hy, 34, skin) + cap + eyes + hat.replaceAll('HX', hx).replaceAll('HY', hy) + held + arm(front, 1) + '</g>'
}
const helmet = (color) => `<g transform="translate(HX HY)">${path('M-40 -8 A40 40 0 0 1 40 -8 Z', color)}${rect(-50, -13, 100, 11, color, 5)}</g>`
const headset = `<g transform="translate(HX HY)">${path('M-38 2 A38 40 0 0 1 38 2', 'none', 'stroke="#23262e" stroke-width="7"')}${rect(-46, -8, 14, 28, '#23262e', 6)}${rect(32, -8, 14, 28, '#23262e', 6)}${path('M-38 18 q4 18 26 16', 'none', 'stroke="#23262e" stroke-width="4"')}</g>`
const jacket = (color) => path('M-40 -100 Q-40 -122 -18 -122 L-9 -122 L-12 14 L-37 12 Z', color) + path('M40 -100 Q40 -122 18 -122 L9 -122 L12 14 L37 12 Z', color)

// Bối cảnh và đồ vật dùng lại
const room = (wall = '#e8eef6', floor = '#cdb79a', at = 470) => rect(0, 0, W, at, wall) + rect(0, at, W, H - at, floor) + rect(0, at - 10, W, 10, '#ffffff')
const outside = (ground = '#c9ccd3', at = 460) => rect(0, 0, W, at, '#cfe6f7') + ellipse(170, 90, 80, 24, '#fff') + ellipse(230, 78, 60, 26, '#fff') + ellipse(760, 70, 90, 24, '#fff') + rect(0, at, W, H - at, ground)
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-11, -90, 22, 92, '#7a5638')}${circle(0, -140, 62, '#5da15b')}${circle(-42, -112, 42, '#6db26a')}${circle(42, -112, 42, '#4f9250')}</g>`
const window_ = (x, y, w, h) => rect(x, y, w, h, '#fff', 4) + rect(x + 10, y + 10, w - 20, h - 20, '#bfe0f3') + rect(x + w / 2 - 4, y, 8, h, '#fff')
const plant = (x, y, s = 1, flower = '') => `<g transform="translate(${x} ${y}) scale(${s})">${[-34, -17, 0, 17, 34].map((d) => line([[0, -48], [d * 0.7, -92], [d * 1.5, -122 + Math.abs(d) * 0.7]], '#4f9250', 13)).join('')}${flower ? [-34, 0, 34].map((d) => circle(d * 1.5, -124 + Math.abs(d) * 0.7, 13, flower)).join('') : ''}${poly([[-34, -56], [34, -56], [25, 0], [-25, 0]], '#c8693f')}${rect(-38, -62, 76, 14, '#b45a33', 3)}</g>`
const chair = (x, y, color = '#48618a', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-38, -150, 76, 76, color, 10)}${line([[-32, -58], [-36, 0]], '#4a4f59', 8)}${line([[32, -58], [36, 0]], '#4a4f59', 8)}${line([[-32, -150], [-32, -58]], '#4a4f59', 7)}${line([[32, -150], [32, -58]], '#4a4f59', 7)}${rect(-44, -68, 88, 16, color, 7)}</g>`
const car = (x, y, color, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${path('M-78 -62 Q-62 -112 -46 -112 H46 Q62 -112 78 -62 Z', color)}${path('M-62 -64 Q-50 -100 -40 -100 H40 Q50 -100 62 -64 Z', '#d3e9f5')}${rect(-88, -66, 176, 48, color, 14)}${rect(-78, -22, 34, 24, '#23262e', 6)}${rect(44, -22, 34, 24, '#23262e', 6)}${circle(-66, -44, 10, '#fff6c9')}${circle(66, -44, 10, '#fff6c9')}${rect(-26, -40, 52, 15, '#fff', 3)}${rect(-88, -20, 176, 7, '#00000033')}</g>`
const bicycle = (x, y, color = '#d2483f', s = 1) => {
  const wheel = (cx) => circle(cx, -46, 44, 'none', 'stroke="#2b2f38" stroke-width="7"') + many(4, (i) => line([[cx - 40 * Math.cos(i * 0.785), -46 - 40 * Math.sin(i * 0.785)], [cx + 40 * Math.cos(i * 0.785), -46 + 40 * Math.sin(i * 0.785)]], '#9aa1ad', 2))
  return `<g transform="translate(${x} ${y}) scale(${s})">${wheel(-72)}${wheel(72)}${line([[-72, -46], [-34, -112], [44, -112], [2, -46], [-72, -46]], color, 8)}${line([[-34, -112], [2, -46]], color, 8)}${line([[72, -46], [42, -132], [64, -140]], color, 8)}${line([[-34, -112], [-38, -128]], color, 7)}${rect(-60, -138, 44, 12, '#2b2f38', 6)}${circle(2, -46, 10, '#2b2f38')}</g>`
}
const cup = (x, y) => rect(x - 11, y - 30, 22, 34, '#fff', 4) + rect(x - 11, y - 20, 22, 14, '#a9713f') + rect(x - 13, y - 35, 26, 7, '#5a4634', 3)
const books = (x, y) => [['#c9493f', 128], ['#3f77c9', 116], ['#e0a83a', 124], ['#4c9a62', 104]].map(([color, width], i) => rect(x - width / 2, y - 26 * (i + 1), width, 24, color, 4) + rect(x - width / 2 + 8, y - 26 * (i + 1) + 5, 6, 14, '#ffffff99')).join('')
const laptop = (x, y) => poly([[x - 62, y - 86], [x + 62, y - 86], [x + 62, y - 4], [x - 62, y - 4]], '#4a4f59') + rect(x - 74, y - 6, 148, 9, '#7d8594', 4)
const sitRight = [[[74, 8], [78, 104]], [[80, 14], [92, 108]]]
const sitLeft = [[[-74, 8], [-78, 104]], [[-80, 14], [-92, 108]]]
const walkRight = [[[4, 82], [-34, 158]], [[24, 80], [36, 163]]]

const scenes = {
  // Bài 1: người đang làm gì
  'p1-1-1': () => room() + window_(90, 80, 210, 190) + plant(850, 470, 1.2)
    + chair(330, 560, '#48618a', 1.25) + person({ x: 330, y: 432, s: 1.12, face: 1, style: 'long', top: '#c9574e', legs: sitRight, back: [[44, 62], [150, 58]], front: [[36, 66], [128, 62]] })
    + rect(410, 398, 430, 20, '#9a6b43', 5) + rect(440, 418, 20, 150, '#7f5636') + rect(790, 418, 20, 150, '#7f5636') + rect(468, 386, 130, 13, '#4a4f59', 4) + many(9, (i) => rect(475 + i * 13, 384, 9, 5, '#dfe3ea'))
    + rect(690, 372, 26, 28, '#4a4f59') + rect(640, 230, 28, 150, '#2b2f38', 6) + poly([[640, 236], [632, 244], [632, 368], [640, 374]], '#a9d6ee'),
  'p1-1-2': () => room('#eef1f4', '#d8dbe0', 520) + rect(430, 70, 470, 480, '#b9c0cb', 6) + [90, 210, 330, 450].map((y, row) => rect(442, y, 446, 104, '#e5e9ef') + many(6, (i) => (row === 0 && i === 0 ? '' : rect(456 + i * 72, y + 22, 58, 82, ['#d9534a', '#3f8fc9', '#e6b03a', '#5aa469'][(i + row) % 4], 5) + rect(464 + i * 72, y + 44, 42, 22, '#ffffffcc', 3)))).join('')
    + person({ x: 370, y: 400, s: 1.12, face: 1, top: '#4c8f63', bottom: '#4a4f66', back: [[-22, 58], [-16, 112]], front: [[44, -52], [84, -142]] })
    + rect(456, 112, 58, 82, '#8c5fc2', 5) + label(485, 160, 'CEREAL', 13) + circle(462, 180, 14, SKIN[0]),
  'p1-1-3': () => room('#e9e4dc', '#b8a68e') + rect(330, 70, 300, 190, '#fff', 6) + rect(342, 82, 276, 166, '#8fb7a0') + label(480, 175, 'LOBBY', 44) + plant(110, 480, 1.4) + plant(850, 480, 1.4)
    + person({ x: 350, y: 390, s: 1.15, face: 1, top: '#2f3b57', bottom: '#2f3b57', over: poly([[-10, -122], [10, -122], [0, -70]], '#fff') + poly([[-3, -112], [3, -112], [4, -78], [-4, -78]], '#c9493f'), front: [[28, 52], [80, 60]] })
    + person({ x: 610, y: 390, s: 1.15, face: -1, style: 'bun', skin: SKIN[2], hair: '#1f1a18', top: '#7a3f5e', bottom: '#4b2b3d', over: poly([[-10, -122], [10, -122], [0, -78]], '#fff'), back: [[-28, 52], [-80, 60]], front: [[22, 58], [16, 112]] }) + ellipse(480, 336, 24, 17, SKIN[0]) + ellipse(494, 336, 15, 14, SKIN[2]),
  'p1-1-4': () => outside('#d8c29a') + rect(560, 150, 330, 312, '#c7cbd3') + many(3, (i) => rect(600 + i * 95, 190, 60, 80, '#8f98a8') + rect(600 + i * 95, 320, 60, 80, '#8f98a8')) + many(5, (i) => line([[545 + i * 88, 130], [545 + i * 88, 462]], '#d98a2b', 7)) + many(3, (i) => line([[540, 140 + i * 110], [905, 140 + i * 110]], '#d98a2b', 7))
    + person({ x: 270, y: 400, s: 1.1, face: 1, lean: 22, top: '#e7a02f', bottom: '#3f547d', hat: helmet('#f2cf2f'), legs: walkRight, back: [[36, 56], [120, 66]], front: [[28, 62], [98, 72]], over: rect(-32, -60, 70, 11, '#fff8') })
    + line([[395, 344], [450, 400], [640, 400]], '#4a4f59', 11) + poly([[430, 372], [668, 372], [636, 470], [462, 470]], '#5e6b7e') + many(3, (row) => many(5 - row, (i) => rect(446 + row * 22 + i * 42, 346 - row * 26, 39, 23, '#b5523b', 2))) + circle(500, 520, 42, '#2b2f38') + circle(500, 520, 18, '#aab1bd') + circle(610, 520, 42, '#2b2f38') + circle(610, 520, 18, '#aab1bd'),
  'p1-1-5': () => room('#eef2f7', '#b9a88f') + rect(420, 60, 380, 230, '#2b2f38', 8) + rect(432, 72, 356, 206, '#fff') + [60, 95, 80, 140, 165].map((h, i) => rect(465 + i * 62, 262 - h, 40, h, ['#5b8def', '#5b8def', '#e6b03a', '#5aa469', '#d9534a'][i], 3)).join('') + line([[455, 262], [775, 262]], '#4a4f59', 4)
    + person({ x: 300, y: 400, s: 1.05, face: 1, style: 'long', top: '#2f7f86', bottom: '#28384f', front: [[52, -14], [128, -44]] })
    + [[190, 2, '#7a5ab0'], [420, 2, '#c26a3a'], [610, 2, '#3f6fb5'], [800, 2, '#5a8f4d']].map(([x, face, top], i) => person({ x, y: 570, s: 1.08, face, top, skin: SKIN[i], hair: ['#2a211c', '#6a4526', '#1f1a18', '#3b2a20'][i], style: i === 1 ? 'long' : 'short', back: [[-12, 50], [6, 90]], front: [[12, 50], [-6, 90]] })).join('')
    + rect(90, 548, 800, 92, '#94683f', 14) + many(4, (i) => rect(170 + i * 190, 562, 70, 36, '#fff', 3)),
  'p1-1-6': () => outside('#8fc27e', 420) + tree(120, 440, 1.5) + tree(850, 430, 1.3) + rect(0, 540, W, 100, '#d9cbb0')
    + rect(300, 330, 330, 22, '#8a5b38', 5) + rect(300, 362, 330, 22, '#8a5b38', 5) + rect(300, 450, 330, 24, '#8a5b38', 5) + rect(320, 330, 16, 240, '#4a4f59') + rect(596, 330, 16, 240, '#4a4f59')
    + person({ x: 450, y: 450, s: 1.05, face: 0, hair: '#8b8d92', top: '#4f6f9f', bottom: '#5b4b3b', legs: [[[-12, 28], [-14, 108]], [[12, 28], [14, 108]]], back: [[-30, 46], [-12, 62]], front: [[30, 46], [12, 62]] })
    + poly([[382, 354], [450, 366], [450, 452], [382, 440]], '#f5f5f0') + poly([[518, 354], [450, 366], [450, 452], [518, 440]], '#e6e6df') + label(416, 384, 'NEWS', 18, '#2b2f38') + many(4, (i) => line([[392, 396 + i * 11], [440, 404 + i * 11]], '#a3a7ae', 3) + line([[460, 404 + i * 11], [508, 396 + i * 11]], '#a3a7ae', 3)) + circle(384, 404, 13, SKIN[0]) + circle(516, 404, 13, SKIN[0])
    + bicycle(745, 580, '#3f77c9', 1.15),
  // Bài 2: đồ vật và phong cảnh
  'p1-2-1': () => outside('#a7abb5', 430) + rect(120, 110, 720, 322, '#d9c3a3') + rect(100, 96, 760, 24, '#a5835a') + many(6, (i) => window_(160 + i * 112, 160, 78, 80)) + many(6, (i) => window_(160 + i * 112, 280, 78, 80))
    + many(6, (i) => line([[60 + i * 168, 450], [42 + i * 176, 610]], '#fff', 6)) + ['#d2483f', '#f0f1f3', '#3f77c9', '#5a5f6b', '#e6b03a'].map((color, i) => car(136 + i * 172, 572, color, 0.86)).join(''),
  'p1-2-2': () => rect(0, 0, 600, 470, '#e8edf4') + rect(600, 0, 360, 470, '#d9e0ea') + rect(0, 470, W, 170, '#b9a88f') + poly([[600, 470], [960, 560], [960, 470]], '#ab9a81') + rect(120, 100, 330, 190, '#fff', 6) + rect(132, 112, 306, 166, '#f7f9fb')
    + rect(90, 440, 380, 20, '#94683f', 5) + rect(120, 460, 16, 120, '#7f5636') + rect(424, 460, 16, 120, '#7f5636')
    + [650, 790].map((x) => many(6, (i) => `<g transform="translate(0 ${-i * 34})">${rect(x - 42, 380, 84, 62, '#48618a', 10)}${rect(x - 48, 474, 96, 16, '#48618a', 7)}${line([[x - 38, 400], [x - 38, 478]], '#4a4f59', 6)}${line([[x + 38, 400], [x + 38, 478]], '#4a4f59', 6)}</g>`) + line([[x - 38, 486], [x - 44, 580]], '#4a4f59', 8) + line([[x + 38, 486], [x + 44, 580]], '#4a4f59', 8)).join(''),
  'p1-2-3': () => outside('#7fb46d', 330) + path('M330 640 C360 520 420 440 440 330 H540 C570 440 640 520 700 640 Z', '#5fa9d6') + rect(0, 326, W, 8, '#6aa35b')
    + [[90, 350, 0.9], [210, 345, 0.8], [330, 340, 0.62], [640, 340, 0.62], [760, 345, 0.8], [880, 350, 0.9], [110, 610, 1.4], [860, 610, 1.4]].map((t) => tree(...t)).join('')
    + path('M250 470 Q500 340 780 470', 'none', 'stroke="#8c6a4a" stroke-width="16"') + rect(230, 462, 570, 26, '#a98058', 4) + many(12, (i) => line([[262 + i * 46, 466], [262 + i * 46, 470 - 122 * (1 - ((i - 5.5) / 6.2) ** 2) * 0.5]], '#8c6a4a', 6)) + rect(236, 486, 40, 70, '#8a8f99') + rect(752, 486, 40, 70, '#8a8f99'),
  'p1-2-4': () => outside('#c9ccd3', 480) + rect(110, 160, 14, 400, '#7f5636') + rect(836, 160, 14, 400, '#7f5636') + many(8, (i) => path(`M${80 + i * 100} 120 h100 v60 a50 30 0 0 1 -100 0 z`, i % 2 ? '#fff' : '#d2483f'))
    + rect(90, 440, 780, 130, '#a6774a', 6) + rect(90, 440, 780, 14, '#8a5f38')
    + [['#d2352f', 180], ['#f08a24', 380], ['#d2352f', 580], ['#f08a24', 780]].map(([color, x]) => many(3, (row) => many(4 - row, (i) => circle(x - 54 + row * 18 + i * 36, 384 - row * 30, 20, color) + ellipse(x - 60 + row * 18 + i * 36, 377 - row * 30, 5, 3, '#fff8'))) + poly([[x - 88, 388], [x + 88, 388], [x + 72, 446], [x - 72, 446]], '#d3a566') + many(3, (i) => line([[x - 80 + i * 3, 402 + i * 14], [x + 80 - i * 3, 402 + i * 14]], '#b58648', 3))).join('') + rect(300, 480, 160, 60, '#2f4a3b', 5) + label(380, 519, 'FRUIT $2', 26) ,
  'p1-2-5': () => room('#f1ebe2', '#8a6848', 560) + window_(90, 70, 220, 230) + rect(120, 430, 720, 30, '#a6774a', 6) + rect(150, 460, 26, 180, '#8a5f38') + rect(784, 460, 26, 180, '#8a5f38')
    + ellipse(390, 424, 62, 12, '#3a4150') + rect(383, 290, 14, 134, '#3a4150') + poly([[340, 200], [440, 200], [478, 300], [302, 300]], '#f0c24b') + poly([[302, 300], [478, 300], [540, 430], [240, 430]], '#fff3b844') + books(620, 430),
  'p1-2-6': () => outside('#cbb79b', 450) + rect(60, 90, 840, 362, '#e4d3bb') + rect(400, 200, 160, 252, '#6b4a32') + rect(414, 214, 132, 180, '#bfe0f3') + window_(120, 200, 220, 170) + window_(620, 200, 220, 170) + many(10, (i) => path(`M${60 + i * 84} 130 h84 v34 a42 22 0 0 1 -84 0 z`, i % 2 ? '#fff' : '#3f8a6a')) + label(480, 120, 'CAFE', 32, '#6b4a32')
    + [190, 480, 770].map((x) => chair(x - 86, 590, '#3f8a6a', 0.92) + chair(x + 86, 590, '#3f8a6a', 0.92) + ellipse(x, 478, 74, 15, '#f7f7f4') + rect(x - 5, 484, 10, 100, '#4a4f59') + ellipse(x, 588, 34, 8, '#4a4f59')).join(''),
  // Bài 3: being, been và âm gần giống
  'p1-3-1': () => rect(0, 0, W, 420, '#e6ebf1') + rect(0, 420, W, 220, '#b7c7d6') + many(4, (i) => rect(90 + i * 230, 130, 130, 292, '#8f6b4c', 4) + circle(204 + i * 230, 285, 7, '#e6c86a')) + ellipse(620, 580, 170, 26, '#dcebf6')
    + person({ x: 400, y: 408, s: 1.12, face: 1, lean: 16, top: '#3f8a8a', bottom: '#38465e', over: rect(-26, -76, 62, 82, '#dfe7ee', 6), back: [[40, 46], [104, 44]], front: [[30, 70], [84, 84]] }) + line([[470, 262], [640, 560]], '#c79a5b', 11) + poly([[618, 548], [664, 548], [708, 596], [588, 596]], '#f4f4f0') + many(6, (i) => line([[628 + i * 6, 556], [600 + i * 19, 592]], '#c3c8cf', 3)) + poly([[190, 500], [270, 500], [258, 588], [202, 588]], '#e6b03a') + path('M192 502 a38 34 0 0 1 76 0', 'none', 'stroke="#4a4f59" stroke-width="5"'),
  'p1-3-2': () => rect(0, 0, W, 400, '#dbe6ee') + rect(0, 60, W, 34, '#6b7280') + rect(520, 170, 440, 250, '#3f77b5', 14) + many(3, (i) => rect(560 + i * 135, 210, 100, 90, '#cfe6f2', 8)) + rect(520, 340, 440, 16, '#f2cf2f') + rect(0, 420, W, 220, '#bfc3cb') + rect(0, 420, W, 14, '#f2cf2f') + rect(70, 130, 190, 60, '#2f4a7d', 6) + label(165, 171, 'PLATFORM 2', 24) + rect(100, 60, 10, 74, '#6b7280') + rect(220, 60, 10, 74, '#6b7280')
    + person({ x: 360, y: 400, s: 1.18, face: 1, top: '#f1f3f6', sleeve: '#8a5a34', over: jacket('#8a5a34'), bottom: '#2f3b52', front: [[24, 58], [44, 116]] }) + line([[448, 402], [448, 442]], '#4a4f59', 7) + rect(400, 440, 96, 140, '#c9493f', 12) + rect(416, 440, 9, 140, '#a5362e') + rect(470, 440, 9, 140, '#a5362e') + circle(418, 588, 9, '#23262e') + circle(478, 588, 9, '#23262e'),
  'p1-3-3': () => room('#eceff3', '#bcae97') + [560, 730].map((x) => rect(x, 200, 160, 370, '#8d97a7', 6) + many(4, (i) => rect(x + 10, 212 + i * 89, 140, 78, '#a5afbe', 4) + rect(x + 55, 242 + i * 89, 50, 10, '#5b6474', 4))).join('')
    + person({ x: 390, y: 400, s: 1.12, face: 1, style: 'bun', skin: SKIN[1], top: '#d08a3c', bottom: '#38465e', back: [[52, 34], [140, 8]], front: [[42, 40], [116, 24]] })
    + rect(478, 292, 92, 60, '#a5afbe', 4) + many(6, (i) => rect(484 + i * 14, 268 + (i % 2) * 6, 10, 34, ['#f4e3b0', '#fff', '#f4e3b0'][i % 3])) + rect(476, 300, 96, 56, '#7f8999', 5) + rect(506, 322, 38, 9, '#4a5262', 4) + poly([[506, 238], [562, 230], [568, 286], [514, 292]], '#fff') + many(3, (i) => line([[518, 250 + i * 11], [556, 245 + i * 11]], '#a3a7ae', 3)) + circle(524, 284, 14, SKIN[1]),
  'p1-3-4': () => room('#eadfce', '#8a6848', 430) + rect(330, 60, 300, 170, '#a5835a', 4) + rect(344, 74, 272, 142, '#9cc3d6') + poly([[344, 216], [430, 130], [500, 190], [560, 140], [616, 216]], '#6f9d7a')
    + [150, 810].map((x) => rect(x - 60, 270, 120, 220, '#7a4f33', 14)).join('') + rect(400, 270, 160, 120, '#7a4f33', 14) + ellipse(480, 490, 400, 120, '#fbfaf6') + ellipse(480, 500, 400, 120, '#00000010')
    + [[230, 480], [480, 440], [730, 480], [480, 560]].map(([x, y]) => ellipse(x, y, 74, 26, '#dfe4ea') + ellipse(x, y, 52, 17, '#fff') + rect(x - 100, y - 24, 6, 50, '#8f98a8', 3) + many(3, (i) => rect(x - 106 + i * 7, y - 30, 4, 20, '#8f98a8', 2)) + rect(x + 92, y - 28, 8, 54, '#8f98a8', 3)).join('') + [[330, 410], [630, 410]].map(([x, y]) => path(`M${x - 18} ${y - 44} h36 q0 34 -18 36 q-18 -2 -18 -36 z`, '#cfe6f2') + rect(x - 2, y - 10, 4, 26, '#cfe6f2') + ellipse(x, y + 18, 16, 4, '#cfe6f2')).join('') + rect(468, 460, 24, 48, '#7fb0a0', 6) + circle(480, 448, 16, '#d9534a') + circle(466, 456, 12, '#e6b03a') + circle(494, 456, 12, '#e6b03a'),
  'p1-3-5': () => outside('#c9ccd3', 480) + rect(0, 120, 300, 362, '#c98f6b') + rect(300, 60, 330, 422, '#b6bfcc') + rect(630, 140, 330, 342, '#d9c3a3') + many(2, (i) => window_(40 + i * 125, 180, 90, 100)) + many(3, (i) => window_(330 + i * 98, 110, 74, 90) + window_(330 + i * 98, 250, 74, 90)) + many(2, (i) => window_(680 + i * 130, 200, 100, 100)) + rect(0, 590, W, 50, '#8d919b')
    + [person({ x: 380, y: 405, s: 1.1, face: 1, style: 'long', hair: '#6a4526', top: '#c9574e', bottom: '#2f3b52', legs: walkRight, front: [[20, 56], [66, 36]] }), person({ x: 580, y: 405, s: 1.1, face: 1, skin: SKIN[2], hair: '#1f1a18', top: '#3f6fb5', bottom: '#5b5f6b', legs: walkRight, front: [[20, 56], [66, 36]] })].join('') + cup(488, 318) + cup(688, 318),
  'p1-3-6': () => rect(0, 0, W, H, '#8a5f48') + rect(0, 560, W, 80, '#c9ccd3') + rect(90, 40, 780, 70, '#2f3b52', 6) + label(480, 90, 'SHOES', 48) + rect(70, 130, 820, 430, '#fff', 6) + rect(86, 146, 788, 398, '#dcecf5')
    + [260, 390, 520].map((y, row) => rect(110, y, 740, 14, '#a6774a') + many(5, (i) => { const color = ['#d2483f', '#2b2f38', '#3f77c9', '#e6b03a', '#8a5a34'][(i + row) % 5]; return [0, 50].map((d) => `<g transform="translate(${140 + i * 145 + d} ${y})">${path('M0 -52 h24 q4 22 34 28 q12 4 10 18 h-68 z', color)}${rect(0, -8, 68, 8, '#fff')}</g>`).join('') })).join('') + poly([[86, 146], [240, 146], [86, 420]], '#ffffff55'),
  // Bài 4: công việc ngày nay
  'p1-4-1': () => room('#e6edf0', '#c2ab8c') + rect(80, 90, 220, 14, '#a6774a') + many(6, (i) => rect(96 + i * 30, 40, 22, 50, ['#c9493f', '#3f77c9', '#5aa469'][i % 3], 3)) + window_(660, 70, 220, 200)
    + person({ x: 480, y: 470, s: 1.3, face: 0, style: 'long', top: '#5aa08c', hat: headset, back: [[-34, 56], [6, 88]], front: [[34, 56], [-6, 88]] }) + rect(140, 450, 680, 26, '#9a6b43', 6) + rect(140, 476, 680, 164, '#b78356') + poly([[390, 372], [570, 372], [582, 452], [378, 452]], '#6b7280') + circle(480, 412, 10, '#c3c8cf') + cup(680, 448) + plant(230, 452, 0.8),
  'p1-4-2': () => outside('#a7abb5', 470) + rect(420, 190, 470, 310, '#f4f5f7', 16) + rect(420, 400, 470, 26, '#e08a2f') + rect(440, 210, 200, 280, '#3a4150', 6) + rect(450, 420, 110, 66, '#c79a5b', 3) + rect(566, 440, 66, 46, '#b58648', 3) + poly([[440, 210], [400, 230], [400, 500], [440, 490]], '#dfe2e7') + label(765, 330, 'DELIVERY', 36, '#e08a2f') + circle(540, 520, 46, '#23262e') + circle(540, 520, 20, '#aab1bd') + circle(790, 520, 46, '#23262e') + circle(790, 520, 20, '#aab1bd')
    + person({ x: 300, y: 405, s: 1.15, face: 1, lean: 10, top: '#e08a2f', bottom: '#38465e', hat: `<g transform="translate(HX HY)">${path('M-37 -10 A37 34 0 0 1 37 -10 Z', '#e08a2f')}${rect(20, -16, 38, 9, '#c06f1c', 4)}</g>`, back: [[40, 40], [138, 30]], front: [[34, 58], [96, 56]] }) + rect(418, 262, 118, 90, '#c79a5b', 4) + rect(470, 262, 16, 90, '#e3c692') + circle(424, 336, 15, SKIN[0]),
  'p1-4-3': () => outside('#c8a77e', 500) + rect(0, 330, W, 12, '#7f8794') + many(20, (i) => rect(12 + i * 50, 340, 8, 162, '#7f8794')) + rect(500, 440, 400, 18, '#94683f', 4) + rect(520, 458, 14, 110, '#7f5636') + rect(866, 458, 14, 110, '#7f5636') + plant(570, 440, 0.95, '#d9534a') + plant(700, 440, 0.95, '#e6b03a') + plant(830, 440, 0.95, '#c46fb8') + tree(90, 340, 0.9)
    + person({ x: 330, y: 405, s: 1.12, face: 1, style: 'bun', hair: '#7a4a28', top: '#7a9e3f', bottom: '#4f6f9f', back: [[-22, 58], [-10, 112]], front: [[42, 28], [108, -6]] }) + poly([[468, 238], [540, 238], [534, 306], [474, 306]], '#3f8fa9') + line([[536, 292], [572, 254]], '#3f8fa9', 11) + rect(562, 242, 26, 10, '#3f8fa9', 4) + path('M472 246 a26 26 0 0 0 0 48', 'none', 'stroke="#3f8fa9" stroke-width="9"') + circle(464, 272, 15, SKIN[0]) + many(5, (i) => line([[574 + i * 4, 262 + i * 5], [578 + i * 4, 276 + i * 7]], '#5fa9d6', 4)),
  'p1-4-4': () => room('#efe6da', '#a08563', 500) + rect(560, 60, 330, 150, '#2f3b36', 8) + label(725, 112, 'COFFEE  $3', 28) + label(725, 156, 'TEA  $2', 28) + rect(120, 100, 260, 14, '#a6774a') + many(6, (i) => cup(150 + i * 40, 96))
    + person({ x: 690, y: 420, s: 1.12, face: -1, style: 'bun', skin: SKIN[1], top: '#f1f3f6', over: rect(-30, -84, 60, 94, '#3f8a6a', 6), back: [[-40, 50], [-92, 34]], front: [[-6, 62], [-60, 74]] })
    + rect(480, 420, 420, 190, '#94683f', 8) + rect(468, 404, 444, 22, '#7a5231', 6) + rect(552, 336, 54, 66, '#3a4150', 6) + rect(560, 344, 38, 24, '#a9d6ee', 3)
    + person({ x: 330, y: 405, s: 1.15, face: 1, top: '#5b6bb0', bottom: '#38465e', back: [[-22, 58], [-18, 112]], front: [[50, 42], [122, 20]] }) + rect(498, 292, 52, 33, '#e6b03a', 5) + rect(498, 299, 52, 7, '#4a4f59') + circle(498, 312, 14, SKIN[0]),
  'p1-4-5': () => room('#e9eef3', '#bfae95') + window_(340, 60, 280, 200) + plant(90, 480, 1.3) + plant(870, 480, 1.3)
    + chair(270, 580, '#c26a3a', 1.2) + chair(690, 580, '#c26a3a', 1.2) + person({ x: 275, y: 452, s: 1.1, face: 1, style: 'long', top: '#7a5ab0', legs: sitRight, back: [[40, 58], [96, 52]], front: [[34, 62], [90, 60]] }) + person({ x: 685, y: 452, s: 1.1, face: -1, skin: SKIN[2], hair: '#1f1a18', top: '#4c8f63', legs: sitLeft, back: [[-34, 62], [-90, 60]], front: [[-40, 58], [-96, 52]] })
    + rect(350, 412, 260, 18, '#94683f', 6) + rect(470, 430, 20, 140, '#7f5636') + rect(420, 566, 120, 12, '#7f5636', 5) + rect(400, 402, 60, 10, '#fff') + rect(500, 402, 60, 10, '#fff') + cup(480, 408),
  'p1-4-6': () => room('#f3e6c8', '#b9a88f', 520) + rect(520, 0, 440, 510, '#8fb7c9') + path('M520 0 q-30 60 0 120 q30 60 -10 130 q-24 60 10 130 q20 60 0 130 h40 V0 Z', '#8fb7c9') + line([[330, 600], [420, 150]], '#d98a2b', 13) + line([[520, 600], [440, 150]], '#d98a2b', 13) + many(6, (i) => line([[345 + i * 14, 540 - i * 66], [505 - i * 13, 540 - i * 66]], '#c0741e', 11)) + rect(396, 138, 70, 16, '#c0741e', 5)
    + person({ x: 425, y: 280, s: 1.02, face: 1, top: '#f1f3f6', bottom: '#4f6f9f', over: rect(-24, -80, 50, 92, '#4f6f9f', 5), hat: `<g transform="translate(HX HY)">${path('M-37 -10 A37 34 0 0 1 37 -10 Z', '#fff')}${rect(18, -16, 36, 8, '#dfe2e7', 4)}</g>`, legs: [[[-10, 60], [-16, 126]], [[10, 56], [16, 126]]], front: [[46, 8], [104, -34]] }) + line([[560, 140], [600, 118]], '#4a4f59', 8) + rect(590, 74, 24, 76, '#5e93a8', 8) + rect(130, 520, 90, 80, '#8fb7c9', 6) + rect(124, 510, 102, 16, '#dfe2e7', 5),
  // Bài 5: phố xá và du lịch
  'p1-5-1': () => outside('#d3cdbf', 450) + tree(120, 430, 1.2) + tree(840, 430, 1.2) + rect(0, 330, W, 14, '#8a5b38') + rect(0, 410, W, 14, '#8a5b38') + many(20, (i) => poly([[14 + i * 50, 300], [28 + i * 50, 286], [42 + i * 50, 300], [42 + i * 50, 470], [14 + i * 50, 470]], '#a6774a')) + ['#d2483f', '#3f77c9', '#5aa469', '#e6b03a'].map((color, i) => bicycle(150 + i * 222, 570, color, 1.02)).join(''),
  'p1-5-2': () => outside('#a7abb5', 440) + rect(560, 150, 400, 292, '#c7d2dc') + many(3, (i) => window_(590 + i * 120, 200, 90, 110)) + tree(100, 440, 1.1)
    + rect(700, 280, 90, 280, '#f4f5f7', 14) + rect(716, 300, 58, 54, '#2f7f5c', 6) + poly([[748, 306], [728, 332], [742, 332], [738, 350], [760, 322], [746, 322]], '#fff') + label(745, 392, 'EV', 26, '#2f7f5c')
    + path('M130 510 Q140 440 210 430 Q270 350 350 350 H450 Q520 356 560 430 Q610 440 612 510 Z', '#3f77c9') + path('M238 430 Q282 372 344 372 H376 V430 Z M392 372 H446 Q500 378 530 430 H392 Z', '#d3e9f5') + rect(122, 500, 498, 26, '#2f5c9e', 10) + circle(230, 524, 48, '#23262e') + circle(230, 524, 22, '#c3c8cf') + circle(510, 524, 48, '#23262e') + circle(510, 524, 22, '#c3c8cf') + rect(564, 446, 26, 24, '#23262e', 5) + path('M590 458 C660 470 640 590 690 540 S690 420 704 410', 'none', 'stroke="#23262e" stroke-width="8"'),
  'p1-5-3': () => rect(0, 0, W, 300, '#cfe6f7') + ellipse(200, 80, 90, 24, '#fff') + ellipse(700, 110, 100, 22, '#fff') + path('M0 300 Q200 200 420 300 T960 290 V320 H0 Z', '#8db58a') + rect(0, 300, W, 340, '#5fa9d6') + many(9, (i) => line([[40 + i * 110, 350 + (i % 3) * 20], [90 + i * 110, 350 + (i % 3) * 20]], '#8cc3e4', 5))
    + ['#d2483f', '#3f8a6a', '#e6b03a'].map((color, i) => `<g transform="translate(${190 + i * 290} 460)">${rect(-5, -230, 10, 200, '#7f5636')}${line([[0, -224], [70, -44]], '#4a4f59', 2)}${line([[0, -224], [-70, -44]], '#4a4f59', 2)}${rect(-34, -72, 74, 40, '#fff', 6)}${rect(-22, -62, 20, 18, '#8cc3e4')}${rect(8, -62, 20, 18, '#8cc3e4')}${path('M-104 -36 H108 Q92 22 60 26 H-66 Q-96 18 -104 -36 Z', color)}${rect(-100, -30, 200, 7, '#ffffffaa')}${line([[60, 0], [96, 66]], '#d9c9a5', 4)}</g>`).join('') + rect(0, 520, W, 56, '#a98058') + many(20, (i) => line([[i * 50, 520], [i * 50, 576]], '#8c6a4a', 3)) + many(7, (i) => rect(40 + i * 146, 500, 20, 120, '#7a5638', 4)),
  'p1-5-4': () => rect(0, 0, W, 420, '#e3e9ef') + rect(0, 420, W, 220, '#c3c8cf') + rect(320, 50, 320, 80, '#2f4a7d', 8) + label(480, 102, 'BAGGAGE CLAIM', 32) + rect(60, 200, 200, 190, '#2b2f38', 6) + many(7, (i) => rect(68 + i * 27, 208, 22, 182, '#4a4f59')) + rect(60, 390, 860, 56, '#3a4150', 10) + many(17, (i) => line([[80 + i * 51, 392], [66 + i * 51, 444]], '#5b6474', 4)) + rect(60, 446, 860, 90, '#aab1bd') + rect(60, 446, 860, 10, '#7f8794')
    + [[340, '#d2483f', 110, 150], [490, '#3f77c9', 90, 130], [640, '#e6b03a', 130, 100], [800, '#4c8f63', 100, 146]].map(([x, color, w, h]) => rect(x - 18, 398 - h - 22, 36, 26, 'none', 8, 'stroke="#4a4f59" stroke-width="7"') + rect(x - w / 2, 400 - h, w, h, color, 12) + rect(x - w / 2 + 14, 400 - h, 8, h, '#0002') + rect(x + w / 2 - 22, 400 - h, 8, h, '#0002')).join(''),
  'p1-5-5': () => rect(0, 0, W, 540, '#e8d6bd') + rect(0, 540, W, 100, '#c9ccd3') + many(5, (row) => many(9, (i) => rect(8 + i * 112 + (row % 2) * 40, 20 + row * 110, 60, 18, '#dcc7a9', 3))) + rect(360, 130, 240, 412, '#fff', 6) + rect(376, 146, 208, 396, '#2f6b5c') + rect(398, 170, 164, 130, '#bfe0f3', 4) + rect(398, 330, 70, 180, '#28594d', 4) + rect(492, 330, 70, 180, '#28594d', 4) + circle(562, 350, 9, '#e6c86a') + rect(330, 540, 300, 20, '#aab1bd', 3) + rect(450, 82, 60, 38, '#fff', 5) + label(480, 110, '24', 28, '#2b2f38') + plant(260, 580, 1.75, '#d9534a') + plant(700, 580, 1.75, '#d9534a'),
  'p1-5-6': () => outside('#c9ccd3', 480) + rect(620, 120, 300, 16, '#4a5262', 4) + rect(640, 136, 260, 250, '#cfe6f2aa') + rect(632, 130, 12, 440, '#4a5262') + rect(896, 130, 12, 440, '#4a5262') + rect(560, 150, 10, 420, '#4a5262') + rect(520, 110, 90, 70, '#2f4a7d', 8) + label(565, 156, 'BUS', 30) + rect(0, 590, W, 50, '#7d818b')
    + [[130, '#c9574e', 'long', 0], [250, '#3f6fb5', 'short', 2], [370, '#e6b03a', 'bun', 1], [490, '#5a8f4d', 'short', 3]].map(([x, top, style, tone]) => person({ x, y: 412, s: 1, face: 1, top, style, skin: SKIN[tone], hair: tone === 2 ? '#1f1a18' : '#4a3222', front: [[12, 58], [30, 100]] })).join('') + rect(268, 500, 0, 0, '#000'),
}

const outDir = resolve(import.meta.dirname, '../apps/web/public/toeic')
const browser = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((file) => file && existsSync(file))
if (!browser) throw new Error('Không tìm thấy Edge hoặc Chrome. Đặt BROWSER_PATH rồi chạy lại.')
const work = mkdtempSync(join(tmpdir(), 'nuti-toeic-'))
mkdirSync(outDir, { recursive: true })
const wanted = process.argv.slice(2)
const jobs = Object.keys(scenes).filter((id) => !wanted.length || wanted.includes(id))
const worker = async () => {
  for (let id = jobs.shift(); id; id = jobs.shift()) {
    const page = join(work, `${id}.html`)
    writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${scenes[id]()}</svg>`)
    await promisify(execFile)(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${join(work, `profile-${id}`)}`, `--window-size=${W},${H}`, `--screenshot=${join(outDir, `${id}.png`)}`, pathToFileURL(page).href])
    console.log(`Đã vẽ ${id}`)
  }
}
await Promise.all([worker(), worker(), worker()])
