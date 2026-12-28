/**
 * Nguồn duy nhất cho màu sắc, bo góc, khoảng cách và chuyển động của Nuti.
 * Web đọc bản CSS sinh ra từ đây (`npm run tokens`), mobile import trực tiếp.
 */
export const brand = {
  name: 'Nuti',
  slogan: 'Learn More. Grow Further.',
}

const light = {
  canvas: '#FFFFFF',
  surface: '#FFFFFF',
  sunken: '#F4F6FA',
  line: '#E3E8F0',
  lineStrong: '#CDD5E1',
  ink: '#2B3445',
  body: '#4A5568',
  muted: '#667085',
  primary: '#2F6BFF',
  primaryHover: '#4379FF',
  primaryEdge: '#1D4BCB',
  onPrimary: '#FFFFFF',
  primarySoft: '#E9F1FF',
  primaryLine: '#A9C7FF',
  primaryInk: '#1F57DB',
  secondary: '#8B5CF6',
  secondaryEdge: '#6D3FD6',
  secondarySoft: '#F3EEFF',
  secondaryInk: '#6B3FD0',
  accent: '#22C55E',
  accentSoft: '#DDF8E6',
  accentInk: '#15773A',
  success: '#1B9447',
  successHover: '#1FA34F',
  successEdge: '#127036',
  warning: '#FF9F1C',
  warningSoft: '#FFF3DC',
  warningInk: '#A65A00',
  danger: '#DE3B3B',
  dangerEdge: '#AE2323',
  dangerSoft: '#FFE4E4',
  dangerInk: '#BC2626',
}

const dark = {
  canvas: '#111A2B',
  surface: '#111A2B',
  sunken: '#1B2740',
  line: '#2C3B57',
  lineStrong: '#43557A',
  ink: '#F1F5F9',
  body: '#CBD5E1',
  muted: '#98A7BF',
  primary: '#3F74F5',
  primaryHover: '#5586FA',
  primaryEdge: '#2450BD',
  onPrimary: '#FFFFFF',
  primarySoft: '#1A2F5A',
  primaryLine: '#365CA8',
  primaryInk: '#9CC0FF',
  secondary: '#9B74F8',
  secondaryEdge: '#6D47C9',
  secondarySoft: '#2C2553',
  secondaryInk: '#CBB6FF',
  accent: '#2FCB69',
  accentSoft: '#14382A',
  accentInk: '#7BEBA6',
  success: '#1B9447',
  successHover: '#1FA34F',
  successEdge: '#0C5727',
  warning: '#FFAE3B',
  warningSoft: '#3B2C12',
  warningInk: '#FFCB73',
  danger: '#DE3B3B',
  dangerEdge: '#992222',
  dangerSoft: '#43202A',
  dangerInk: '#FFADAD',
}

export const palettes = { light, dark }

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, full: 999 }

/** Độ dày phần đế của nút và thẻ bấm được, tạo cảm giác nổi như phím thật. */
export const depth = 4

/** Độ lệch ngang (px) của từng bài trên đường học, lặp lại theo vòng. */
export const pathOffsets = [0, 46, 72, 46, 0, -46, -72, -46]

/** Màu biểu ngữ của từng chương, lặp lại theo vòng. */
export const unitTones = ['primary', 'success', 'secondary']

/**
 * Thanh điều hướng dưới (px): thanh nổi bo tròn, cạnh trên lõm cong ở giữa để đỡ nút tròn.
 * `clearance` là khoảng nội dung cần chừa ở đáy màn hình để không bị thanh che.
 */
export const tabBar = { height: 68, margin: 12, maxWidth: 480, circle: 58, rise: 27, clearance: 116 }

/** Đường viền SVG của thanh điều hướng dưới theo bề rộng thật, để góc và chỗ lõm không bị méo. */
export function tabBarPath(width) {
  const { height } = tabBar
  const [edge, corner, notch, dip] = [1, 22, 60, 38]
  const middle = width / 2
  const [right, bottom] = [width - edge, height - edge]
  return [
    `M${edge + corner} ${edge}H${middle - notch}`,
    `C${middle - 38} ${edge} ${middle - 36} ${dip} ${middle} ${dip}`,
    `C${middle + 36} ${dip} ${middle + 38} ${edge} ${middle + notch} ${edge}`,
    `H${right - corner}Q${right} ${edge} ${right} ${edge + corner}V${bottom - corner}Q${right} ${bottom} ${right - corner} ${bottom}`,
    `H${edge + corner}Q${edge} ${bottom} ${edge} ${bottom - corner}V${edge + corner}Q${edge} ${edge} ${edge + corner} ${edge}Z`,
  ].join('')
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 }

export const fontSize = { xs: 12, sm: 13, base: 15, md: 16, lg: 18, xl: 22, '2xl': 28, '3xl': 34 }

/** Chuyển động dùng chung: thời lượng (ms) và đường cong cubic-bezier. */
export const motion = {
  fast: 150,
  base: 240,
  flip: 480,
  easeOut: [0.22, 1, 0.36, 1],
}

/** Sắc thái dùng cho nhãn, ô biểu tượng và thông báo. */
export const tones = {
  neutral: { bg: 'sunken', fg: 'body' },
  primary: { bg: 'primarySoft', fg: 'primaryInk' },
  secondary: { bg: 'secondarySoft', fg: 'secondaryInk' },
  accent: { bg: 'accentSoft', fg: 'accentInk' },
  warning: { bg: 'warningSoft', fg: 'warningInk' },
  danger: { bg: 'dangerSoft', fg: 'dangerInk' },
}
