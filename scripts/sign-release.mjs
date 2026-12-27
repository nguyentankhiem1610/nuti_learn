// Tạo nuti-release.json (phiên bản, mã băm từng tệp) và chữ ký của nó. App dựa vào đây để nhận bản mới thật.
//   node scripts/sign-release.mjs --check          kiểm tra khóa trong GitHub Secrets khớp với app
//   node scripts/sign-release.mjs 1.0.1 release    ký các tệp trong thư mục release
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PUBLIC_KEY = new URL('../desktop/update-key.pub.pem', import.meta.url)

function fail(message) {
  console.error(message)
  process.exit(1)
}

function loadKey() {
  const secret = process.env.UPDATE_PRIVATE_KEY?.trim()
  if (!secret) fail('Thiếu UPDATE_PRIVATE_KEY trong GitHub Secrets.')
  let publicPem
  try {
    publicPem = readFileSync(PUBLIC_KEY, 'utf8')
  } catch {
    fail('Thiếu desktop/update-key.pub.pem. Chạy "npm run release:keys" rồi commit tệp đó.')
  }
  let key
  try {
    key = createPrivateKey({ key: Buffer.from(secret, 'base64'), format: 'der', type: 'pkcs8' })
  } catch {
    fail('UPDATE_PRIVATE_KEY không đọc được. Hãy dán lại nguyên nội dung tệp UPDATE_PRIVATE_KEY.txt.')
  }
  const spki = (value) => createPublicKey(value).export({ type: 'spki', format: 'der' })
  if (!spki(key).equals(spki(publicPem))) fail('UPDATE_PRIVATE_KEY không cùng cặp với desktop/update-key.pub.pem.')
  return key
}

const key = loadKey()
if (process.argv[2] === '--check') {
  console.log('Khóa khớp với app.')
} else {
  const [version, dir] = process.argv.slice(2)
  const names = readdirSync(dir)
  const describe = (name) => {
    if (!names.includes(name)) fail(`Thiếu tệp ${name}.`)
    const data = readFileSync(join(dir, name))
    return { name, size: data.length, sha512: createHash('sha512').update(data).digest('base64') }
  }
  const manifest = Buffer.from(`${JSON.stringify({
    version,
    windows: describe(`Nuti-Setup-${version}.exe`),
    android: describe(`Nuti-${version}.apk`),
  }, null, 2)}\n`)
  writeFileSync(join(dir, 'nuti-release.json'), manifest)
  writeFileSync(join(dir, 'nuti-release.json.sig'), sign(null, manifest, key).toString('base64'))
  console.log(manifest.toString())
}
