import { isNewerVersion } from '@nuti/shared'
import { nativeApplicationVersion } from 'expo-application'
import { File, Paths } from 'expo-file-system'
import { getContentUriAsync } from 'expo-file-system/legacy'
import { startActivityAsync } from 'expo-intent-launcher'

const RELEASES = 'https://github.com/nguyentankhiem1610/nuti_learn/releases'
const FLAG_GRANT_READ_URI_PERMISSION = 1

/** Trả về { version, size, url } khi GitHub có bản mới hơn bản đang cài, ngược lại trả về null. */
export async function findUpdate() {
  const response = await fetch(`${RELEASES}/latest/download/nuti-release.json`)
  if (!response.ok) return null
  const { version, android } = await response.json()
  if (!isNewerVersion(version, nativeApplicationVersion)) return null
  return { version, size: android.size, url: `${RELEASES}/download/${version}/${android.name}` }
}

export function downloadUpdate({ url, size }, onProgress) {
  return File.downloadFileAsync(url, new File(Paths.cache, 'nuti-update.apk'), {
    idempotent: true,
    onProgress: ({ bytesWritten }) => onProgress(Math.min(100, Math.round((bytesWritten / size) * 100))),
  })
}

/** Mở màn hình cài đặt của Android. Android tự từ chối tệp không ký bằng cùng khóa với bản đang cài. */
export async function installUpdate(file) {
  await startActivityAsync('android.intent.action.INSTALL_PACKAGE', {
    data: await getContentUriAsync(file.uri),
    flags: FLAG_GRANT_READ_URI_PERMISSION,
  })
}
