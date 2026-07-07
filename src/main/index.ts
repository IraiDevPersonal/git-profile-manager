import { app, BrowserWindow, dialog, shell } from 'electron'
import { join } from 'path'
import { DatabaseService } from './services/database'
import { GitService } from './services/git'
import { SSHService } from './services/ssh'
import { registerIpcHandlers } from './ipc'
import { logger } from './services/logger'
import { getDatabasePath } from './utils/paths'

let mainWindow: BrowserWindow | null = null
let db: DatabaseService | null = null

// Packaged builds get their icon from the OS bundle (icns/ico) automatically —
// this path only resolves correctly when running from source in dev mode.
const isDev = Boolean(process.env.ELECTRON_RENDERER_URL)
const devIconPath = join(__dirname, '../../build/icon.png')

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 960,
    height: 640,
    show: false,
    autoHideMenuBar: true,
    ...(isDev ? { icon: devIconPath } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  mainWindow.once('ready-to-show', () => mainWindow?.show())

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  try {
    if (isDev && process.platform === 'darwin') {
      app.dock?.setIcon(devIconPath)
    }

    db = new DatabaseService(getDatabasePath())
    logger.info('Database ready', { path: getDatabasePath() })

    registerIpcHandlers({ db, git: new GitService(), ssh: new SSHService() })

    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error('Failed to start the app', { error: message })
    dialog.showErrorBox(
      'Git Config Manager no pudo iniciar',
      `${message}\n\nRevisa app.log para más detalles.`
    )
    app.quit()
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  db?.close()
})
