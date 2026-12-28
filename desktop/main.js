// Bản Nuti cho Windows: một cửa sổ mở trang web đã deploy.
// Nhờ mở đúng địa chỉ web, API và máy dịch nhận yêu cầu như từ trình duyệt, không phải sửa CORS,
// và mỗi lần deploy web thì bản .exe tự có giao diện mới.
const { app, BrowserWindow, Menu, shell } = require('electron')
const path = require('node:path')
const { checkForUpdate } = require('./update.js')

const APP_URL = 'https://nutilearn.vercel.app'
const OFFLINE_PAGE = path.join(__dirname, 'offline.html')
// Nút đăng nhập Google, Facebook trên web chỉ hiện khi thấy dấu này, vì bản cũ chưa biết nhận kết quả trả về.
const OAUTH_MARK = 'NutiOAuth/1'
const ALLOWED_PERMISSIONS = new Set(['clipboard-sanitized-write'])

let win

const isAppUrl = (url) => URL.canParse(url) && new URL(url).origin === APP_URL

// Liên kết ra ngoài mở bằng trình duyệt mặc định.
function openOutside(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url)
}

// Google chặn đăng nhập trong cửa sổ nhúng, nên trang đăng nhập mở ở trình duyệt mặc định rồi gọi lại
// ứng dụng bằng nuti://oauth?... Trang web giữ khóa riêng của lượt đó nên chỉ cửa sổ này dùng được mã.
function loginReturnUrl(argv) {
  const link = argv.find((item) => item.startsWith('nuti://oauth'))
  if (!link || !URL.canParse(link)) return null
  const { searchParams } = new URL(link)
  const params = new URLSearchParams()
  for (const key of ['oauth_code', 'oauth_error']) if (searchParams.has(key)) params.set(key, searchParams.get(key))
  return params.size ? `${APP_URL}/login?${params}` : null
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 560,
    title: 'Nuti',
    backgroundColor: '#F8FAFC',
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true },
  })

  const { webContents } = win
  webContents.session.setPermissionRequestHandler((_contents, permission, done) => done(ALLOWED_PERMISSIONS.has(permission)))
  webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url)
    return { action: 'deny' }
  })
  webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return
    event.preventDefault()
    openOutside(url)
  })
  webContents.on('did-fail-load', (_event, code, _description, _url, isMainFrame) => {
    // -3 là lần tải bị hủy vì có lần tải khác thay thế, không phải lỗi mạng.
    if (isMainFrame && code !== -3) win.loadFile(OFFLINE_PAGE)
  })

  webContents.setUserAgent(`${webContents.getUserAgent()} ${OAUTH_MARK}`)
  win.loadURL(loginReturnUrl(process.argv) ?? APP_URL).catch(() => {})
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', (_event, argv) => {
    if (!win) return
    const url = loginReturnUrl(argv)
    if (url) win.loadURL(url).catch(() => {})
    if (win.isMinimized()) win.restore()
    win.focus()
  })
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(() => {
    app.setAppUserModelId('vn.nuti.desktop')
    if (app.isPackaged) app.setAsDefaultProtocolClient('nuti')
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Sửa', submenu: [{ role: 'undo', label: 'Hoàn tác' }, { role: 'redo', label: 'Làm lại' }, { type: 'separator' }, { role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn tất cả' }] },
      { label: 'Xem', submenu: [{ role: 'reload', label: 'Tải lại' }, { type: 'separator' }, { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'resetZoom', label: 'Cỡ gốc' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Toàn màn hình' }] },
    ]))
    createWindow()
    // Mất mạng hoặc chưa có bản phát hành nào thì vẫn dùng bản đang có.
    if (app.isPackaged) checkForUpdate(win).catch((error) => console.warn('Không kiểm tra được bản mới:', error.message))
  })
}
