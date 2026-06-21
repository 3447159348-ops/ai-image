const { app, BrowserWindow, ipcMain, clipboard, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const { collectImageFiles } = require('./utils/image-input')
const { loadConfig, saveConfig, isConfigured } = require('./utils/config')
const { callImageApi } = require('./utils/api')
const { saveImage, copyImageToClipboard } = require('./utils/image')
const sharp = require('sharp')
const TaskQueue = require('./utils/queue')

const isDev = !app.isPackaged || process.env.npm_lifecycle_event === 'electron:dev'

let ipcHandlersRegistered = false
let queueHandlersRegistered = false
const queue = new TaskQueue()

function registerConfigHandlers() {
  if (ipcHandlersRegistered) return
  ipcHandlersRegistered = true
  ipcMain.handle('get-config', () => loadConfig())
  ipcMain.handle('set-config', (_, config) => saveConfig(config))
  ipcMain.handle('set-title-bar-overlay', (_, options) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      if (!win.isDestroyed()) {
        win.setTitleBarOverlay(options)
      }
    })
  })
}

function registerQueueHandlers() {
  if (queueHandlersRegistered) return
  queueHandlersRegistered = true

  ipcMain.handle('add-tasks', (_, tasks) => {
    return queue.add(tasks)
  })

  ipcMain.handle('start-queue', () => {
    const config = loadConfig()
    queue.setConcurrency(config.concurrency)
    return queue.start(async (task) => {
      const imageDataUrl = await callImageApi({ config, task })

      if (task.outputMode === 'clipboard') {
        await copyImageToClipboard({ imageDataUrl, ratio: task.ratio, format: task.format })
      } else {
        await saveImage({
          imageDataUrl,
          ratio: task.ratio,
          format: task.format,
          outputFolder: config.outputFolder,
          originalName: task.originalName,
        })
      }

      return { imageDataUrl }
    })
  })

  ipcMain.handle('pause-queue', () => queue.pause())
  ipcMain.handle('retry-failed', () => queue.retryFailed())
  ipcMain.handle('clear-completed', () => queue.clearCompleted())

  ipcMain.handle('delete-task', (_, taskId) => {
    queue.removeTask(taskId)
  })

  ipcMain.handle('reset-task', (_, taskId) => {
    queue.resetTask(taskId)
  })

  ipcMain.handle('read-file-thumbnail', async (_, filePath) => {
    try {
      if (!fs.existsSync(filePath)) return null
      const ext = path.extname(filePath).toLowerCase()
      const mime = ext === '.png' ? 'image/png' : 'image/jpeg'
      const buffer = await sharp(filePath)
        .resize(200, 200, { fit: 'cover' })
        .toBuffer()
      return `data:${mime};base64,${buffer.toString('base64')}`
    } catch {
      return null
    }
  })

  ipcMain.handle('pick-output-folder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: '选择输出文件夹',
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('save-image', async (_, { imageDataUrl, ratio, format, outputFolder, originalName }) => {
    return saveImage({ imageDataUrl, ratio, format, outputFolder, originalName })
  })

  ipcMain.handle('copy-image-to-clipboard', async (_, { imageDataUrl, ratio, format }) => {
    return copyImageToClipboard({ imageDataUrl, ratio, format })
  })

  queue.on('update', (tasks) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      if (!win.isDestroyed()) {
        win.webContents.send('queue-update', tasks)
      }
    })
  })
}

function createWindow() {
  registerConfigHandlers()
  registerQueueHandlers()

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#181b21',
      symbolColor: '#9aa3b2',
      height: 32,
    },
    backgroundColor: '#181b21',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    const devUrl = process.env.DEV_SERVER_URL || 'http://localhost:5173'
    win.loadURL(devUrl)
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

  let lastPasteTime = 0
  win.webContents.on('before-input-event', (event, input) => {
    if (input.control && input.key.toLowerCase() === 'v') {
      const now = Date.now()
      if (now - lastPasteTime < 500) return
      lastPasteTime = now

      const image = clipboard.readImage()
      if (!image.isEmpty()) {
        if (!win.isDestroyed()) {
          win.webContents.send('image-pasted', image.toPNG().toString('base64'))
        }
      } else {
        // 检查焦点是否在输入框内，如果是则不拦截文字粘贴
        win.webContents.executeJavaScript(`
          (function() {
            var el = document.activeElement;
            return { tag: el ? el.tagName : '', editable: el ? el.isContentEditable : false };
          })()
        `).then((result) => {
          if (!result || win.isDestroyed()) return
          var editable = ['INPUT', 'TEXTAREA', 'SELECT']
          if (!editable.includes(result.tag) && !result.editable) {
            win.webContents.send('paste-no-image')
          }
        }).catch(() => {})
      }
    }
  })

  return win
}

ipcMain.handle('notify-drop', (_, paths) => {
  const files = collectImageFiles(paths)
  BrowserWindow.getAllWindows().forEach((w) => {
    if (!w.isDestroyed()) {
      w.webContents.send('files-dropped', files)
    }
  })
})

app.whenReady().then(() => {
  if (!isConfigured()) {
    const win = createWindow()
    win.webContents.once('did-finish-load', () => {
      if (!win.isDestroyed()) {
        win.webContents.send('open-settings-required')
      }
    })
  } else {
    createWindow()
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
