// Tạo khóa ký một lần duy nhất: npm run release:keys
// Khóa bí mật nằm ngoài repo (mặc định D:\nuti-khoa). Chỉ khóa công khai được ghi vào repo.
import { execFileSync, spawnSync } from 'node:child_process'
import { generateKeyPairSync, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(process.argv[2] ?? join(root, '..', 'nuti-khoa'))
const publicKeyFile = resolve(process.argv[3] ?? join(root, 'desktop', 'update-key.pub.pem'))

function stop(message) {
  console.error(message)
  process.exit(1)
}

// Tạo khóa mới sau khi đã phát hành thì các máy đang dùng không cập nhật được nữa.
if (existsSync(out)) stop(`${out} đã tồn tại. Không tạo khóa mới để tránh mất khóa đang dùng.`)
if (existsSync(publicKeyFile)) stop(`${publicKeyFile} đã tồn tại, nghĩa là khóa đã được tạo trước đó.`)

const java = spawnSync('java', ['-XshowSettings:properties', '-version'], { encoding: 'utf8' })
const javaHome = /java\.home = (.+)/.exec(java.stderr ?? '')?.[1].trim()
if (!javaHome) stop('Không tìm thấy Java. Cài JDK 17 trở lên tại https://adoptium.net rồi chạy lại.')
const keytool = join(javaHome, 'bin', process.platform === 'win32' ? 'keytool.exe' : 'keytool')
if (!existsSync(keytool)) stop(`Không tìm thấy ${keytool}. Cần cài JDK, không phải JRE.`)

mkdirSync(out)
const password = randomBytes(24).toString('base64url')
const keystore = join(out, 'nuti-release.keystore')
execFileSync(keytool, [
  '-genkeypair', '-keystore', keystore, '-storetype', 'PKCS12', '-alias', 'nuti',
  '-keyalg', 'RSA', '-keysize', '4096', '-validity', '10000', '-dname', 'CN=Nuti',
  '-storepass:env', 'KEYSTORE_PASSWORD',
], { env: { ...process.env, KEYSTORE_PASSWORD: password }, stdio: 'inherit' })

const { publicKey, privateKey } = generateKeyPairSync('ed25519')
const save = (name, value) => writeFileSync(join(out, `${name}.txt`), value)
save('ANDROID_KEYSTORE_BASE64', readFileSync(keystore).toString('base64'))
save('ANDROID_KEYSTORE_PASSWORD', password)
save('UPDATE_PRIVATE_KEY', privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'))
writeFileSync(publicKeyFile, publicKey.export({ type: 'spki', format: 'pem' }))

console.log(`Đã tạo khóa trong ${out}
Đã ghi khóa công khai vào ${publicKeyFile}

Việc cần làm: thêm 3 tệp .txt vào GitHub Secrets và sao lưu cả thư mục khóa.
Không gửi các tệp này cho ai và không chép vào thư mục dự án.`)
