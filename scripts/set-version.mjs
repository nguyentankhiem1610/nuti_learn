// Ghi số phiên bản lấy từ tag vào bản Windows và bản Android: node scripts/set-version.mjs 1.0.1
import { readFileSync, writeFileSync } from 'node:fs'

const version = process.argv[2] ?? ''
const parts = /^(0|[1-9]\d*)\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})$/.exec(version)?.slice(1).map(Number)
if (!parts) {
  console.error(`Tag "${version}" không đúng dạng 1.0.1 (ba số, không có số 0 ở đầu, hai số sau tối đa 999).`)
  process.exit(1)
}

function edit(path, change) {
  const file = new URL(`../${path}`, import.meta.url)
  const json = JSON.parse(readFileSync(file, 'utf8'))
  change(json)
  writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`)
}

edit('desktop/package.json', (json) => { json.version = version })
edit('apps/mobile/app.json', ({ expo }) => {
  expo.version = version
  // Android chỉ cho cài đè khi số này không nhỏ hơn bản đang có.
  expo.android.versionCode = parts[0] * 1_000_000 + parts[1] * 1000 + parts[2]
})
console.log(`Phiên bản ${version}`)
