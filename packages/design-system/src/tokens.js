/**
 * Nguồn duy nhất cho màu sắc, bo góc, khoảng cách và chuyển động của Nuti.
 * Web đọc bản CSS sinh ra từ đây (`npm run tokens`), mobile import trực tiếp.
 */
export const brand = {
  name: 'Nuti',
  slogan: 'Learn More. Grow Further.',
}

const light = {
  canvas: '#F8FAFC',
  surface: '#FFFFFF',
  sunken: '#F1F5F9',
  line: '#E2E8F0',
  lineStrong: '#CBD5E1',
  ink: '#0F172A',
  body: '#334155',
  muted: '#64748B',
  primary: '#2563EB',
  primaryHover: '#1D4ED8',
  onPrimary: '#FFFFFF',
  primarySoft: '#EFF6FF',
  primaryLine: '#BFDBFE',
  primaryInk: '#1D4ED8',
  secondary: '#6366F1',
  secondarySoft: '#EEF2FF',
  secondaryInk: '#4338CA',
  accent: '#22C55E',
  accentSoft: '#F0FDF4',
  accentInk: '#15803D',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
  warningInk: '#B45309',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  dangerInk: '#B91C1C',
}

const dark = {
  canvas: '#0B1120',
  surface: '#131C2E',
  sunken: '#1B2740',
  line: '#26344F',
  lineStrong: '#3B4C6B',
  ink: '#F1F5F9',
  body: '#CBD5E1',
  muted: '#94A3B8',
  primary: '#2F6BF0',
  primaryHover: '#4B82F5',
  onPrimary: '#FFFFFF',
  primarySoft: '#172A4F',
  primaryLine: '#2B4A86',
  primaryInk: '#93B8FD',
  secondary: '#818CF8',
  secondarySoft: '#23264D',
  secondaryInk: '#B4BCFE',
  accent: '#22C55E',
  accentSoft: '#11301F',
  accentInk: '#6EE7A0',
  warning: '#F59E0B',
  warningSoft: '#36280E',
  warningInk: '#FBC55A',
  danger: '#DC2626',
  dangerSoft: '#3B1A1E',
  dangerInk: '#FCA5A5',
}

export const palettes = { light, dark }

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 }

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
