/** Ảnh bìa khóa học vẽ bằng SVG, mỗi chủ đề một hình. */
const art = {
  work: `<rect x="120" y="58" width="160" height="96" rx="10" fill="#FFF"/><rect x="138" y="76" width="70" height="8" rx="4" fill="@main"/><rect x="138" y="94" width="104" height="8" rx="4" fill="#CBD5E1"/><rect x="138" y="112" width="86" height="8" rx="4" fill="#CBD5E1"/><path d="M92 154H308L298 170H102Z" fill="@main"/><rect x="236" y="74" width="28" height="28" rx="14" fill="#22C55E"/>`,
  speaking: `<path d="M92 56H232A14 14 0 0 1 246 70V116A14 14 0 0 1 232 130H138L112 152V130H106A14 14 0 0 1 92 116V70A14 14 0 0 1 106 56Z" fill="#FFF"/><path d="M122 93V93M142 82V104M162 74V112M182 84V102M202 78V108M220 90V96" stroke="@main" stroke-width="7" stroke-linecap="round"/><path d="M264 92H296A12 12 0 0 1 308 104V140A12 12 0 0 1 296 152H292V168L272 152H222A12 12 0 0 1 212 144H238C252 144 264 132 264 118Z" fill="@main"/>`,
  grammar: `<rect x="96" y="66" width="62" height="42" rx="10" fill="#FFF"/><rect x="169" y="66" width="62" height="42" rx="10" fill="@main"/><rect x="242" y="66" width="62" height="42" rx="10" fill="#FFF"/><path d="M127 108V130H273V108M200 108V146" stroke="@main" stroke-width="4"/><rect x="164" y="146" width="72" height="26" rx="8" fill="#22C55E"/><path d="M112 87H142M258 87H288" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/><path d="M185 87H215" stroke="#FFF" stroke-width="7" stroke-linecap="round"/>`,
  listening: `<path d="M140 122V108A60 60 0 0 1 260 108V122" stroke="@main" stroke-width="11" fill="none"/><rect x="124" y="110" width="34" height="54" rx="14" fill="#FFF"/><rect x="242" y="110" width="34" height="54" rx="14" fill="#FFF"/><path d="M182 124V148M200 114V158M218 124V148" stroke="#22C55E" stroke-width="7" stroke-linecap="round"/>`,
  travel: `<circle cx="200" cy="112" r="58" fill="#FFF"/><path d="M142 112H258M200 54C176 78 176 146 200 170M200 54C224 78 224 146 200 170M152 84H248M152 140H248" stroke="#CBD5E1" stroke-width="4" fill="none"/><path d="M200 126C184 104 180 96 180 88A20 20 0 0 1 220 88C220 96 216 104 200 126Z" fill="@main"/><circle cx="200" cy="88" r="7" fill="#FFF"/>`,
  daily: `<path d="M136 84H238V126A38 38 0 0 1 200 164H174A38 38 0 0 1 136 126Z" fill="#FFF"/><path d="M238 96H250A17 17 0 0 1 250 130H237" stroke="#FFF" stroke-width="9" fill="none"/><path d="M164 68C156 58 172 54 164 42M188 68C180 58 196 54 188 42M212 68C204 58 220 54 212 42" stroke="@main" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="187" cy="122" r="16" fill="#22C55E"/><rect x="118" y="168" width="140" height="8" rx="4" fill="@main"/>`,
}

const tints = {
  work: ['#DBEAFE', '#2563EB'],
  speaking: ['#E0E7FF', '#6366F1'],
  grammar: ['#DCFCE7', '#2563EB'],
  listening: ['#FEF3C7', '#4F46E5'],
  travel: ['#E0F2FE', '#2563EB'],
  daily: ['#E0E7FF', '#4F46E5'],
}

export const coverNames = Object.keys(art)

export function courseCover(name) {
  const key = art[name] ? name : 'daily'
  const [bg, main] = tints[key]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" fill="none"><rect width="400" height="200" fill="${bg}"/>${art[key].replaceAll('@main', main)}</svg>`
}
