/**
 * Hạt Nuti: một hạt giống tròn đang nảy mầm. Mọi hình đều là chuỗi SVG,
 * nên web (thẻ img) và mobile (react-native-svg) dùng chung một nguồn.
 */
const BODY = '#2563EB'
const SHADE = '#1D4ED8'
const LEAF = '#22C55E'
const LEAF_DARK = '#16A34A'

const sprout = `
  <path d="M60 34C60 26 60 22 59 16" stroke="${LEAF_DARK}" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M59 19C50 20 42 15 40 5C51 3 58 8 59 19Z" fill="${LEAF}"/>
  <path d="M60 23C62 13 70 8 81 10C80 20 71 26 60 23Z" fill="${LEAF_DARK}"/>`

const seed = `
  <path d="M60 32C84 32 98 50 98 72C98 94 82 108 60 108C38 108 22 94 22 72C22 50 36 32 60 32Z" fill="${BODY}"/>
  <path d="M98 72C98 94 82 108 60 108C46 108 35 102 28 93C44 100 80 98 91 53C96 58 98 65 98 72Z" fill="${SHADE}"/>
  <ellipse cx="60" cy="74" rx="27" ry="21" fill="#FFFFFF"/>`

const eyes = `<circle cx="50" cy="71" r="4" fill="#0F172A"/><circle cx="70" cy="71" r="4" fill="#0F172A"/>`
const arc = (x) => `<path d="M${x - 5} 72Q${x} 66 ${x + 5} 72" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round" fill="none"/>`
const smile = `<path d="M53 80Q60 87 67 80" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round" fill="none"/>`

const moods = {
  hello: `${eyes}${smile}<path d="M97 70C105 66 108 60 109 53" stroke="${BODY}" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  celebrate: `${arc(50)}${arc(70)}<path d="M52 78H68C68 85 64 88 60 88C56 88 52 85 52 78Z" fill="#0F172A"/>
    <path d="M24 62C16 57 13 50 13 43M96 62C104 57 107 50 107 43" stroke="${BODY}" stroke-width="8" stroke-linecap="round" fill="none"/>
    <circle cx="22" cy="24" r="4" fill="#F59E0B"/><circle cx="101" cy="22" r="4" fill="#6366F1"/><rect x="28" y="8" width="6" height="6" rx="1.5" fill="#6366F1"/><rect x="90" y="36" width="6" height="6" rx="1.5" fill="#F59E0B"/>`,
  think: `<circle cx="52" cy="69" r="4" fill="#0F172A"/><circle cx="72" cy="69" r="4" fill="#0F172A"/><path d="M55 83H66" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="97" cy="38" r="4" fill="#CBD5E1"/><circle cx="106" cy="26" r="6" fill="#CBD5E1"/>`,
  sleep: `<path d="M45 71Q50 76 55 71M65 71Q70 76 75 71" stroke="#0F172A" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="60" cy="83" r="3" fill="#0F172A"/>
    <path d="M93 22H104L93 35H104" stroke="#6366F1" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  read: `${eyes}<path d="M56 81Q60 84 64 81" stroke="#0F172A" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M60 93C50 88 38 88 28 91V112C38 109 50 109 60 114C70 109 82 109 92 112V91C82 88 70 88 60 93Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
    <path d="M60 93V114M36 97L52 99M36 103L52 105M84 97L68 99M84 103L68 105" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>`,
}

/** @param {'hello'|'celebrate'|'think'|'sleep'|'read'} mood */
export function mascot(mood = 'hello') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">${sprout}${seed}${moods[mood] ?? moods.hello}</svg>`
}

export const stickerNames = Object.keys(moods)

/** Biểu tượng ứng dụng: chữ N với mầm lá ở cuối nét. */
export const logoMark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="18" fill="${BODY}"/><path d="M20 47V25L42 47V31" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 28C40 18 45 11 55 11C56 21 51 28 42 28Z" fill="${LEAF}"/></svg>`
