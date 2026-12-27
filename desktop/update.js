// Hỏi GitHub Releases xem có bản mới không. Chỉ cài bản có chữ ký khớp với update-key.pub.pem.
const { dialog, net } = require('electron')
const { autoUpdater } = require('electron-updater')
const { verify } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const RELEASES = 'https://github.com/nguyentankhiem1610/nuti_learn/releases/download'

async function download(url) {
  const response = await net.fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

/** Đúng khi chủ khóa đã ký đúng phiên bản và đúng tệp cài này. electron-updater sẽ so mã băm sau khi tải. */
function isTrusted({ version, files }, manifest, signature, publicKey) {
  if (!verify(null, manifest, publicKey, Buffer.from(signature.toString(), 'base64'))) return false
  const signed = JSON.parse(manifest)
  return signed.version === version && files.length === 1 && files[0].sha512 === signed.windows.sha512
}

async function checkForUpdate(win) {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = false

  const result = await autoUpdater.checkForUpdates()
  if (!result?.isUpdateAvailable || win.isDestroyed()) return
  const { updateInfo } = result
  const [manifest, signature] = await Promise.all(
    ['nuti-release.json', 'nuti-release.json.sig'].map((name) => download(`${RELEASES}/${updateInfo.version}/${name}`)),
  )
  if (!isTrusted(updateInfo, manifest, signature, fs.readFileSync(path.join(__dirname, 'update-key.pub.pem')))) {
    throw new Error('Chữ ký của bản mới không khớp')
  }
  if (win.isDestroyed()) return

  const { response } = await dialog.showMessageBox(win, {
    type: 'info',
    title: 'Nuti',
    message: `Đã có Nuti ${updateInfo.version}`,
    detail: 'Bấm Cập nhật để tải bản mới. Nuti sẽ tự mở lại khi cài xong.',
    buttons: ['Cập nhật', 'Để sau'],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
  })
  if (response !== 0 || win.isDestroyed()) return

  const title = win.getTitle()
  const showProgress = ({ percent }) => {
    if (win.isDestroyed()) return
    win.setProgressBar(percent / 100)
    win.setTitle(`Đang tải bản cập nhật ${Math.round(percent)}%`)
  }
  autoUpdater.on('download-progress', showProgress)
  try {
    showProgress({ percent: 0 })
    await autoUpdater.downloadUpdate()
    autoUpdater.quitAndInstall(true, true)
  } catch (error) {
    if (!win.isDestroyed()) {
      await dialog.showMessageBox(win, { type: 'warning', title: 'Nuti', message: 'Chưa cập nhật được', detail: 'Hãy kiểm tra mạng, rồi mở lại Nuti để thử lần nữa.', buttons: ['Đóng'] })
    }
    throw error
  } finally {
    autoUpdater.off('download-progress', showProgress)
    if (!win.isDestroyed()) {
      win.setProgressBar(-1)
      win.setTitle(title)
    }
  }
}

module.exports = { checkForUpdate, isTrusted }
