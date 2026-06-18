const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { collectImageFiles } = require('./utils/image-input')
const { loadConfig, saveConfig, isConfigured } = require('./utils/config')

const isDev = !app.isPackaged || process.env.npm_lifecycle_event === 'electron:dev'

let ipcHandlersRegistered = false

function registerConfigHandlers() {
  if (ipcHandlersRegistered) return
  ipcHandlersRegistered = true
  ipcMain.handle('get-config', () => loadConfig())
  ipcMain.handle('set-config', (_, config) => saveConfig(config))
}

function createWindow() {
  registerConfigHandlers()

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  win.webContents.on('dom-ready', () => {
    win.webContents.executeJavaScript(`
      document.addEventListener('dragover', (e) => e.preventDefault())
      document.addEventListener('drop', (e) => {
        e.preventDefault()
        window.electronAPI.__notifyDrop?.(Array.from(e.dataTransfer.files).map(f => f.path))
      })
    `)
  })

  return win
}

ipcMain.handle('notify-drop', (_, paths) => {
  const files = collectImageFiles(paths)
  BrowserWindow.getAllWindows().forEach((w) => {
    w.webContents.send('files-dropped', files)
  })
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
