import { writeFileSync } from 'node:fs'
import { motion, palettes, radius } from '../src/tokens.js'

const kebab = (key) => key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
const vars = (palette) =>
  Object.entries(palette).map(([key, value]) => `  --nuti-${kebab(key)}: ${value};`).join('\n')

const css = `/* Tệp sinh tự động từ tokens.js. Sửa tokens.js rồi chạy "npm run tokens". */
:root {
  color-scheme: light;
${vars(palettes.light)}
}

:root[data-theme='dark'] {
  color-scheme: dark;
${vars(palettes.dark)}
}

@theme inline {
${Object.keys(palettes.light).map((key) => `  --color-${kebab(key)}: var(--nuti-${kebab(key)});`).join('\n')}
}

@theme {
  --font-sans: 'Nunito Variable', Nunito, system-ui, sans-serif;
  --radius-control: ${radius.md}px;
  --radius-card: ${radius.lg}px;
  --font-weight-medium: 600;
  --font-weight-semibold: 700;
  --font-weight-bold: 800;
  --font-weight-extrabold: 900;
  --tracking-tight: -0.01em;
  --shadow-raised: 0 8px 24px -6px rgb(15 23 42 / 0.12), 0 2px 6px -2px rgb(15 23 42 / 0.06);
  --shadow-overlay: 0 24px 56px -12px rgb(15 23 42 / 0.3);
  --ease-nuti: cubic-bezier(${motion.easeOut.join(', ')});
  --nuti-flip: ${motion.flip}ms;
}
`
writeFileSync(new URL('../src/theme.css', import.meta.url), css)
console.log('Đã sinh theme.css')
