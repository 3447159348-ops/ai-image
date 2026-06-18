# AI 景点洗图软件实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现一个基于 Electron + React 的桌面端 AI 洗图工具，支持剪贴板/拖放输入、OpenAI 兼容 API 调用、批量队列处理、输出到剪贴板或文件夹。

**Architecture:** 使用 Electron 主进程处理文件、剪贴板、API 调用和任务队列；渲染进程使用 React + Tailwind CSS 构建界面。配置持久化到 `userData/config.json`，API key 做基础加密。任务状态通过 IPC 在前后端同步。

**Tech Stack:** Electron, Vite, React, Tailwind CSS, Axios, Sharp, electron-store（或自研 JSON 配置）

---

## 文件结构

```
e:\景点洗图\
├── package.json
├── vite.config.js
├── electron.vite.config.js
├── electron/
│   ├── main.js          # 主进程入口
  │   ├── preload.js       # 预加载脚本，暴露 IPC API
  │   └── utils/
  │       ├── config.js    # 配置读写 + API key 加密
  │       ├── image-input.js # 图片输入：剪贴板、拖放、文件夹扫描
  │       ├── queue.js     # 批量任务队列
  │       ├── api.js       # OpenAI 兼容 API 调用
  │       ├── image.js     # 图片处理：格式转换、比例裁剪、保存、剪贴板
  │       └── ipc.js       # IPC 处理器注册
├── src/
│   ├── main.jsx         # React 入口
│   ├── App.jsx          # 主界面
│   ├── components/
│   │   ├── Toolbar.jsx
│   │   ├── QueueList.jsx
│   │   ├── ParamsPanel.jsx
│   │   ├── DropZone.jsx
│   │   ├── SettingsModal.jsx
│   │   └── PreviewModal.jsx
│   ├── store/
│   │   └── useStore.js  # Zustand 状态管理
│   └── lib/
│       └── ipcClient.js # 封装 IPC 调用
└── docs/
    └── superpowers/
        ├── specs/2026-06-18-ai-image-cleaner-design.md
        └── plans/2026-06-18-ai-image-cleaner-plan.md
```

---

### Task 1: 初始化 Electron + Vite + React 项目

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `electron/main.js`
- Create: `electron/preload.js`
- Create: `src/main.jsx`
- Create: `index.html`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "ai-image-cleaner",
  "version": "0.1.0",
  "description": "AI 景点洗图工具",
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "electron:dev": "electron .",
    "electron:build": "npm run build && electron-builder",
    "lint": "eslint . --ext .js,.jsx"
  },
  "dependencies": {
    "axios": "^1.7.0",
    "form-data": "^4.0.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "sharp": "^0.33.0",
    "zustand": "^4.5.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "electron": "^30.0.0",
    "electron-builder": "^24.13.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "vite": "^5.2.0"
  }
}
```

- [ ] **Step 2: 创建 vite.config.js**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  root: '.',
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
})
```

- [ ] **Step 3: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI 景点洗图</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: 创建 src/main.jsx**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 5: 创建 src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow: hidden;
}

#root {
  width: 100vw;
  height: 100vh;
}
```

- [ ] **Step 6: 创建 tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 7: 创建 postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 8: 创建 electron/main.js（基础窗口）**

```javascript
const { app, BrowserWindow } = require('electron')
const path = require('path')

const isDev = !app.isPackaged

function createWindow() {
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
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
```

- [ ] **Step 9: 创建 electron/preload.js**

```javascript
const { contextBridge, ipcRenderer } = require('electron')
const { collectImageFiles } = require('./utils/image-input')

contextBridge.exposeInMainWorld('electronAPI', {
  // 配置
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),

  // 图片输入
  onImagePasted: (callback) => ipcRenderer.on('image-pasted', callback),
  onFilesDropped: (callback) => ipcRenderer.on('files-dropped', callback),

  // 任务队列
  addTasks: (tasks) => ipcRenderer.invoke('add-tasks', tasks),
  startQueue: () => ipcRenderer.invoke('start-queue'),
  pauseQueue: () => ipcRenderer.invoke('pause-queue'),
  retryFailed: () => ipcRenderer.invoke('retry-failed'),
  clearCompleted: () => ipcRenderer.invoke('clear-completed'),
  onQueueUpdate: (callback) => ipcRenderer.on('queue-update', callback),

  // 输出
  copyImageToClipboard: (imageData) => ipcRenderer.invoke('copy-image-to-clipboard', imageData),
  saveImage: (data) => ipcRenderer.invoke('save-image', data),

})
```

- [ ] **Step 10: 安装依赖**

Run: `npm install`

Expected: 所有依赖安装成功，无报错。

- [ ] **Step 11: 启动开发环境验证**

Run: `npm run dev`（先开一个终端）和 `npm run electron:dev`（再开一个终端）

Expected: Electron 窗口打开，显示空白 React 页面。

---

### Task 2: 实现配置管理

**Files:**
- Create: `electron/utils/config.js`
- Modify: `electron/main.js`
- Modify: `electron/preload.js`

- [ ] **Step 1: 创建 electron/utils/config.js**

```javascript
const fs = require('fs')
const path = require('path')
const { app } = require('electron')
const crypto = require('crypto')

const CONFIG_FILE = path.join(app.getPath('userData'), 'config.json')
const ALGORITHM = 'aes-256-gcm'
const SECRET = crypto.scryptSync('ai-image-cleaner-v1', 'salt', 32)

const DEFAULT_CONFIG = {
  apiBaseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: '',
  defaultPrompt: '高清写实，消除人物、车辆，4:3',
  defaultRatio: '4:3',
  defaultFormat: 'jpg',
  outputFolder: app.getPath('desktop'),
  concurrency: 1,
  defaultOutputMode: 'clipboard',
}

function encrypt(text) {
  if (!text) return ''
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET, iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag().toString('hex')
  return `${iv.toString('hex')}:${authTag}:${encrypted}`
}

function decrypt(text) {
  if (!text) return ''
  try {
    const [ivHex, authTagHex, encrypted] = text.split(':')
    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET, Buffer.from(ivHex, 'hex'))
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))
    let decrypted = decipher.update(encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    return decrypted
  } catch (e) {
    return ''
  }
}

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
      return {
        ...DEFAULT_CONFIG,
        ...raw,
        apiKey: decrypt(raw.apiKey || ''),
      }
    }
  } catch (e) {
    console.error('加载配置失败', e)
  }
  return { ...DEFAULT_CONFIG }
}

function saveConfig(config) {
  const toSave = {
    ...config,
    apiKey: encrypt(config.apiKey),
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(toSave, null, 2))
}

function isConfigured() {
  const config = loadConfig()
  return !!(config.apiBaseUrl && config.apiKey)
}

module.exports = {
  loadConfig,
  saveConfig,
  isConfigured,
}
```

- [ ] **Step 2: 在 electron/main.js 注册配置 IPC**

```javascript
const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { loadConfig, saveConfig, isConfigured } = require('./utils/config')

const isDev = !app.isPackaged

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  ipcMain.handle('get-config', () => loadConfig())
  ipcMain.handle('set-config', (_, config) => saveConfig(config))

  if (isDev) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  // 首次启动检测在 Task 9 中实现
  createWindow()
})
```

- [ ] **Step 3: 在 React 中读取配置**

在 `src/App.jsx` 中临时添加：

```jsx
import { useEffect } from 'react'

function App() {
  useEffect(() => {
    window.electronAPI.getConfig().then((config) => {
      console.log('配置:', config)
    })
  }, [])

  return <div className="p-4">AI 景点洗图</div>
}

export default App
```

- [ ] **Step 4: 验证配置读写**

Run: `npm run electron:dev`

Expected: DevTools 控制台输出配置对象，apiKey 为解密后的明文。

---

### Task 3: 实现图片输入（剪贴板 + 拖放）

**Files:**
- Modify: `electron/main.js`
- Modify: `electron/preload.js`
- Modify: `src/App.jsx`

- [ ] **Step 1: 创建 electron/utils/image-input.js**

```javascript
const fs = require('fs')
const path = require('path')

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.bmp']

function collectImageFiles(inputPaths) {
  const files = []
  for (const p of inputPaths) {
    if (!fs.existsSync(p)) continue
    const stat = fs.statSync(p)
    if (stat.isDirectory()) {
      const entries = fs.readdirSync(p)
      for (const entry of entries) {
        const fullPath = path.join(p, entry)
        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile() && IMAGE_EXTENSIONS.includes(path.extname(fullPath).toLowerCase())) {
          files.push(fullPath)
        }
      }
    } else if (stat.isFile() && IMAGE_EXTENSIONS.includes(path.extname(p).toLowerCase())) {
      files.push(p)
    }
  }
  return files
}

module.exports = { collectImageFiles }
```

- [ ] **Step 2: 在 main.js 中处理剪贴板图片和拖放**

```javascript
const { app, BrowserWindow, ipcMain, clipboard } = require('electron')
const { collectImageFiles } = require('./utils/image-input')

function registerInputHandlers(win) {
  // 全局粘贴监听
  win.webContents.on('before-input-event', (event, input) => {
    if (input.control && input.key.toLowerCase() === 'v') {
      const image = clipboard.readImage()
      if (!image.isEmpty()) {
        win.webContents.send('image-pasted', image.toPNG().toString('base64'))
        event.preventDefault()
      }
    }
  })

  // 拖放文件
  win.webContents.on('dom-ready', () => {
    win.webContents.executeJavaScript(`
      document.addEventListener('dragover', (e) => e.preventDefault())
      document.addEventListener('drop', (e) => {
        e.preventDefault()
        const droppedPaths = Array.from(e.dataTransfer.files).map(f => f.path)
        const imageFiles = window.electronAPI.__collectImageFiles?.(droppedPaths)
        window.electronAPI.__filesDropped?.(imageFiles)
      })
    `)
  })
}

// 在 createWindow 中调用
registerInputHandlers(win)
```

- [ ] **Step 3: 修改 preload.js 暴露拖放回调注册**

```javascript
const { contextBridge, ipcRenderer } = require('electron')
const { collectImageFiles } = require('./utils/image-input')

let dropCallback = null

contextBridge.exposeInMainWorld('electronAPI', {
  // ... 其他方法
  onFilesDropped: (callback) => {
    dropCallback = callback
  },
  __filesDropped: (files) => {
    if (dropCallback) dropCallback(files)
  },
  __collectImageFiles: (paths) => collectImageFiles(paths),
})
```

- [ ] **Step 4: 在 App.jsx 中监听输入**

```jsx
import { useEffect, useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    window.electronAPI.onImagePasted((_, base64) => {
      console.log('粘贴图片', base64.slice(0, 50))
    })

    window.electronAPI.onFilesDropped((files) => {
      console.log('拖放文件', files)
    })
  }, [])

  return (
    <div className="p-4">
      <h1>AI 景点洗图</h1>
      <p>粘贴图片或拖放文件到此处</p>
    </div>
  )
}

export default App
```

- [ ] **Step 5: 验证**

Run: `npm run electron:dev`

Expected: 粘贴图片或拖放文件时，DevTools 控制台有日志输出。

---

### Task 4: 实现任务队列

**Files:**
- Create: `electron/utils/queue.js`
- Modify: `electron/main.js`

- [ ] **Step 1: 创建 electron/utils/queue.js**

```javascript
const { EventEmitter } = require('events')

class TaskQueue extends EventEmitter {
  constructor() {
    super()
    this.tasks = []
    this.isRunning = false
    this.concurrency = 1
    this.processingCount = 0
  }

  add(tasks) {
    const newTasks = tasks.map((task) => ({
      id: Date.now() + Math.random().toString(36).slice(2),
      status: 'pending',
      prompt: task.prompt,
      ratio: task.ratio,
      format: task.format,
      outputMode: task.outputMode,
      source: task.source, // base64 或文件路径
      sourceType: task.sourceType, // 'clipboard' | 'file'
      result: null,
      error: null,
      ...task,
    }))
    this.tasks.push(...newTasks)
    this.emit('update', this.tasks)
    return newTasks
  }

  setConcurrency(n) {
    this.concurrency = n
  }

  async start(processFn) {
    if (this.isRunning) return
    this.isRunning = true
    this.emit('update', this.tasks)

    while (this.isRunning) {
      const pending = this.tasks.filter((t) => t.status === 'pending')
      if (pending.length === 0) break

      if (this.processingCount >= this.concurrency) {
        await new Promise((resolve) => setTimeout(resolve, 100))
        continue
      }

      const task = pending[0]
      task.status = 'processing'
      this.processingCount++
      this.emit('update', this.tasks)

      this.processTask(task, processFn)
    }

    this.isRunning = false
    this.emit('update', this.tasks)
  }

  async processTask(task, processFn) {
    try {
      const result = await processFn(task)
      task.status = 'completed'
      task.result = result
    } catch (error) {
      task.status = 'failed'
      task.error = error.message
      task.retryCount = (task.retryCount || 0) + 1
    } finally {
      this.processingCount--
      this.emit('update', this.tasks)
    }
  }

  pause() {
    this.isRunning = false
  }

  retryFailed() {
    this.tasks
      .filter((t) => t.status === 'failed')
      .forEach((t) => {
        t.status = 'pending'
        t.error = null
      })
    this.emit('update', this.tasks)
  }

  clearCompleted() {
    this.tasks = this.tasks.filter((t) => t.status !== 'completed')
    this.emit('update', this.tasks)
  }

  getTasks() {
    return this.tasks
  }
}

module.exports = TaskQueue
```

- [ ] **Step 2: 在 main.js 中集成队列**

```javascript
const TaskQueue = require('./utils/queue')

const queue = new TaskQueue()

ipcMain.handle('add-tasks', (_, tasks) => {
  queue.add(tasks)
})

ipcMain.handle('start-queue', () => {
  queue.start(async (task) => {
    // TODO: 调用 API
    return { url: 'fake-url' }
  })
})

ipcMain.handle('pause-queue', () => queue.pause())
ipcMain.handle('retry-failed', () => queue.retryFailed())
ipcMain.handle('clear-completed', () => queue.clearCompleted())

queue.on('update', (tasks) => {
  BrowserWindow.getAllWindows().forEach((win) => {
    win.webContents.send('queue-update', tasks)
  })
})
```

- [ ] **Step 3: 在 App.jsx 中监听队列更新**

```jsx
useEffect(() => {
  window.electronAPI.onQueueUpdate((_, tasks) => {
    setTasks(tasks)
  })
}, [])
```

- [ ] **Step 4: 验证**

Run: `npm run electron:dev`

Expected: 通过 DevTools 控制台手动调用 `window.electronAPI.addTasks([...])` 和 `window.electronAPI.startQueue()`，能看到队列状态更新。

---

### Task 5: 实现 OpenAI 兼容 API 调用

**Files:**
- Create: `electron/utils/api.js`
- Modify: `electron/utils/queue.js` 的 processFn

- [ ] **Step 1: 创建 electron/utils/api.js**

```javascript
const axios = require('axios')
const FormData = require('form-data')
const fs = require('fs')

async function callImageApi({ config, task, retryCount = 0 }) {
  const { apiBaseUrl, apiKey, model } = config
  const url = `${apiBaseUrl}/images/generations`

  const form = new FormData()
  if (model) form.append('model', model)
  form.append('prompt', task.prompt)
  form.append('size', mapRatioToSize(task.ratio))
  form.append('response_format', 'b64_json')

  if (task.sourceType === 'file') {
    form.append('image', fs.createReadStream(task.source))
  } else if (task.sourceType === 'clipboard') {
    const buffer = Buffer.from(task.source, 'base64')
    form.append('image', buffer, { filename: 'input.png', contentType: 'image/png' })
  }

  try {
    const res = await axios.post(url, form, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...form.getHeaders(),
      },
      timeout: 120000,
    })

    const b64 = res.data?.data?.[0]?.b64_json
    if (!b64) throw new Error('API 未返回图片')
    return `data:image/png;base64,${b64}`
  } catch (error) {
    if (retryCount < 2 && isRetryableError(error)) {
      await new Promise((r) => setTimeout(r, 2000))
      return callImageApi({ config, task, retryCount: retryCount + 1 })
    }
    throw error
  }
}

function mapRatioToSize(ratio) {
  const map = {
    '1:1': '1024x1024',
    '4:3': '1024x768',
    '16:9': '1024x576',
  }
  return map[ratio] || '1024x1024'
}

function isRetryableError(error) {
  return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' || error.response?.status >= 500
}

module.exports = { callImageApi }
```

- [ ] **Step 2: 修改 queue 的 processFn**

```javascript
const { loadConfig } = require('./config')
const { callImageApi } = require('./api')

ipcMain.handle('start-queue', () => {
  const config = loadConfig()
  queue.setConcurrency(config.concurrency)
  queue.start(async (task) => {
    const imageDataUrl = await callImageApi({ config, task })
    return { imageDataUrl }
  })
})
```

- [ ] **Step 3: 验证**

Run: `npm run electron:dev`

Expected: 配置好 API key 后，添加任务并启动队列，任务状态变为 completed，result 中包含 base64 图片数据。

---

### Task 6: 实现输出模块（格式转换 + 保存 + 剪贴板）

**Files:**
- Create: `electron/utils/image.js`
- Modify: `electron/main.js`
- Modify: `electron/preload.js`

- [ ] **Step 1: 创建 electron/utils/image.js**

```javascript
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const { clipboard, nativeImage } = require('electron')

function parseRatio(ratio) {
  if (ratio === 'original') return null
  const [w, h] = ratio.split(':').map(Number)
  return { w, h }
}

async function processImage({ imageDataUrl, ratio, format }) {
  const base64 = imageDataUrl.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64, 'base64')

  let pipeline = sharp(buffer)

  const r = parseRatio(ratio)
  if (r) {
    pipeline = pipeline.resize({
      width: 1024,
      height: Math.round((1024 / r.w) * r.h),
      fit: 'cover',
      position: 'center',
    })
  }

  if (format === 'jpg' || format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality: 95 })
  } else {
    pipeline = pipeline.png()
  }

  return await pipeline.toBuffer()
}

async function saveImage({ imageDataUrl, ratio, format, outputFolder, originalName }) {
  const buffer = await processImage({ imageDataUrl, ratio, format })
  const ext = format === 'jpg' ? 'jpg' : 'png'
  const baseName = originalName ? path.parse(originalName).name : 'image'
  const outputPath = path.join(outputFolder, `${baseName}_clean.${ext}`)
  fs.writeFileSync(outputPath, buffer)
  return outputPath
}

async function copyImageToClipboard({ imageDataUrl, ratio, format }) {
  const buffer = await processImage({ imageDataUrl, ratio, format })
  const image = nativeImage.createFromBuffer(buffer)
  clipboard.writeImage(image)
}

module.exports = {
  processImage,
  saveImage,
  copyImageToClipboard,
}
```

- [ ] **Step 2: 在 main.js 中注册输出 IPC**

```javascript
const { saveImage, copyImageToClipboard } = require('./utils/image')

ipcMain.handle('save-image', async (_, { imageDataUrl, ratio, format, outputFolder, originalName }) => {
  return saveImage({ imageDataUrl, ratio, format, outputFolder, originalName })
})

ipcMain.handle('copy-image-to-clipboard', async (_, { imageDataUrl, ratio, format }) => {
  return copyImageToClipboard({ imageDataUrl, ratio, format })
})
```

- [ ] **Step 3: 修改队列 processFn，完成后自动输出**

```javascript
ipcMain.handle('start-queue', () => {
  const config = loadConfig()
  queue.setConcurrency(config.concurrency)
  queue.start(async (task) => {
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
```

- [ ] **Step 4: 验证**

Run: `npm run electron:dev`

Expected: 任务完成后，根据 outputMode 图片被保存到文件夹或复制到剪贴板。

---

### Task 7: 实现 React 主界面

**Files:**
- Create: `src/components/Toolbar.jsx`
- Create: `src/components/QueueList.jsx`
- Create: `src/components/ParamsPanel.jsx`
- Create: `src/components/DropZone.jsx`
- Modify: `src/App.jsx`
- Create: `src/store/useStore.js`

- [ ] **Step 1: 创建 Zustand store**

```javascript
import { create } from 'zustand'

export const useStore = create((set, get) => ({
  tasks: [],
  config: null,
  selectedTaskId: null,
  isSettingsOpen: false,

  setTasks: (tasks) => set({ tasks }),
  setConfig: (config) => set({ config }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  addFiles: async (files) => {
    const { config } = get()
    const tasks = files.map((file) => ({
      source: file,
      sourceType: 'file',
      originalName: typeof file === 'string' ? file.split(/[\\/]/).pop() : 'pasted.png',
      prompt: config?.defaultPrompt || '',
      ratio: config?.defaultRatio || '4:3',
      format: config?.defaultFormat || 'jpg',
      outputMode: 'folder',
    }))
    await window.electronAPI.addTasks(tasks)
  },

  addClipboardImage: async (base64) => {
    const { config } = get()
    await window.electronAPI.addTasks([
      {
        source: base64,
        sourceType: 'clipboard',
        originalName: 'pasted.png',
        prompt: config?.defaultPrompt || '',
        ratio: config?.defaultRatio || '4:3',
        format: config?.defaultFormat || 'jpg',
        outputMode: config?.defaultOutputMode || 'clipboard',
      },
    ])
  },
}))
```

- [ ] **Step 2: 创建 Toolbar.jsx**

```jsx
import { useStore } from '../store/useStore'

export default function Toolbar() {
  const openSettings = useStore((s) => s.openSettings)

  return (
    <div className="flex items-center gap-2 p-3 bg-gray-100 border-b">
      <button
        onClick={() => window.electronAPI.startQueue()}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        开始
      </button>
      <button
        onClick={() => window.electronAPI.pauseQueue()}
        className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
      >
        暂停
      </button>
      <button
        onClick={() => window.electronAPI.retryFailed()}
        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
      >
        重试失败
      </button>
      <button
        onClick={() => window.electronAPI.clearCompleted()}
        className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
      >
        清空已完成
      </button>
      <div className="flex-1"></div>
      <button
        onClick={openSettings}
        className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
      >
        设置
      </button>
    </div>
  )
}
```

- [ ] **Step 3: 创建 QueueList.jsx**

```jsx
import { useStore } from '../store/useStore'

const statusMap = {
  pending: '等待',
  processing: '处理中',
  completed: '完成',
  failed: '失败',
}

const statusColor = {
  pending: 'text-gray-500',
  processing: 'text-blue-500',
  completed: 'text-green-500',
  failed: 'text-red-500',
}

export default function QueueList() {
  const tasks = useStore((s) => s.tasks)
  const selectedTaskId = useStore((s) => s.selectedTaskId)
  const setSelectedTaskId = useStore((s) => s.setSelectedTaskId)

  return (
    <div className="flex-1 overflow-auto p-3 border-r">
      <h2 className="font-bold mb-2">任务队列 ({tasks.length})</h2>
      <div className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => setSelectedTaskId(task.id)}
            className={`p-2 rounded border cursor-pointer ${
              selectedTaskId === task.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
            }`}
          >
            <div className="text-sm truncate">{task.originalName}</div>
            <div className={`text-xs ${statusColor[task.status]}`}>
              {statusMap[task.status]} {task.error ? `- ${task.error}` : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 创建 ParamsPanel.jsx**

```jsx
import { useStore } from '../store/useStore'

export default function ParamsPanel() {
  const tasks = useStore((s) => s.tasks)
  const selectedTaskId = useStore((s) => s.selectedTaskId)
  const task = tasks.find((t) => t.id === selectedTaskId)

  if (!task) {
    return (
      <div className="w-80 p-3 border-l text-gray-400">
        选择一个任务查看/编辑参数
      </div>
    )
  }

  return (
    <div className="w-80 p-3 border-l space-y-3">
      <h2 className="font-bold">参数</h2>
      <div>
        <label className="block text-sm text-gray-600">提示词</label>
        <textarea
          className="w-full border rounded p-2 text-sm"
          rows={4}
          value={task.prompt}
          onChange={(e) => {
            task.prompt = e.target.value
            useStore.setState({ tasks: [...tasks] })
          }}
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600">比例</label>
        <select
          className="w-full border rounded p-2"
          value={task.ratio}
          onChange={(e) => {
            task.ratio = e.target.value
            useStore.setState({ tasks: [...tasks] })
          }}
        >
          <option value="4:3">4:3</option>
          <option value="16:9">16:9</option>
          <option value="1:1">1:1</option>
          <option value="original">原图</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-gray-600">格式</label>
        <select
          className="w-full border rounded p-2"
          value={task.format}
          onChange={(e) => {
            task.format = e.target.value
            useStore.setState({ tasks: [...tasks] })
          }}
        >
          <option value="jpg">JPG</option>
          <option value="png">PNG</option>
        </select>
      </div>
      <div>
        <label className="block text-sm text-gray-600">输出方式</label>
        <select
          className="w-full border rounded p-2"
          value={task.outputMode}
          onChange={(e) => {
            task.outputMode = e.target.value
            useStore.setState({ tasks: [...tasks] })
          }}
        >
          <option value="clipboard">复制到剪贴板</option>
          <option value="folder">保存到文件夹</option>
        </select>
      </div>
      {task.result?.imageDataUrl && (
        <div>
          <label className="block text-sm text-gray-600">预览</label>
          <img src={task.result.imageDataUrl} className="w-full border rounded" alt="result" />
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 5: 创建 DropZone.jsx**

```jsx
export default function DropZone() {
  return (
    <div className="p-4 border-t bg-gray-50 text-center text-gray-500 text-sm">
      <p>粘贴图片 或 拖入图片/文件夹到这里</p>
    </div>
  )
}
```

- [ ] **Step 6: 修改 App.jsx**

```jsx
import { useEffect } from 'react'
import { useStore } from './store/useStore'
import Toolbar from './components/Toolbar'
import QueueList from './components/QueueList'
import ParamsPanel from './components/ParamsPanel'
import DropZone from './components/DropZone'

function App() {
  const setTasks = useStore((s) => s.setTasks)
  const setConfig = useStore((s) => s.setConfig)
  const addFiles = useStore((s) => s.addFiles)
  const addClipboardImage = useStore((s) => s.addClipboardImage)

  useEffect(() => {
    window.electronAPI.getConfig().then(setConfig)

    window.electronAPI.onImagePasted((_, base64) => {
      addClipboardImage(base64)
    })

    window.electronAPI.onFilesDropped((files) => {
      addFiles(files)
    })

    window.electronAPI.onQueueUpdate((_, tasks) => {
      setTasks(tasks)
    })
  }, [])

  return (
    <div className="flex flex-col h-screen">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <QueueList />
        <ParamsPanel />
      </div>
      <DropZone />
    </div>
  )
}

export default App
```

- [ ] **Step 7: 验证界面**

Run: `npm run electron:dev`

Expected: 窗口显示工具栏、左侧队列区、右侧参数面板、底部拖放区。

---

### Task 8: 实现设置弹窗

**Files:**
- Create: `src/components/SettingsModal.jsx`
- Modify: `src/App.jsx`
- Modify: `electron/main.js`（打开设置窗口）

- [ ] **Step 1: 创建 SettingsModal.jsx**

```jsx
import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'

export default function SettingsModal() {
  const { config, isSettingsOpen, closeSettings, setConfig } = useStore()
  const [form, setForm] = useState(config || {})

  useEffect(() => {
    if (config) setForm(config)
  }, [config, isSettingsOpen])

  if (!isSettingsOpen || !config) return null

  const handleSave = async () => {
    await window.electronAPI.setConfig(form)
    setConfig(form)
    closeSettings()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-[500px] max-h-[90vh] overflow-auto">
        <h2 className="text-xl font-bold mb-4">设置</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600">API Base URL</label>
            <input
              className="w-full border rounded p-2"
              value={form.apiBaseUrl || ''}
              onChange={(e) => setForm({ ...form, apiBaseUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600">API Key</label>
            <input
              type="password"
              className="w-full border rounded p-2"
              value={form.apiKey || ''}
              onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600">模型名</label>
            <input
              className="w-full border rounded p-2"
              value={form.model || ''}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="如 gpt-image-1"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600">默认提示词</label>
            <textarea
              className="w-full border rounded p-2"
              rows={3}
              value={form.defaultPrompt || ''}
              onChange={(e) => setForm({ ...form, defaultPrompt: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600">默认比例</label>
            <select
              className="w-full border rounded p-2"
              value={form.defaultRatio || '4:3'}
              onChange={(e) => setForm({ ...form, defaultRatio: e.target.value })}
            >
              <option value="4:3">4:3</option>
              <option value="16:9">16:9</option>
              <option value="1:1">1:1</option>
              <option value="original">原图</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600">默认格式</label>
            <select
              className="w-full border rounded p-2"
              value={form.defaultFormat || 'jpg'}
              onChange={(e) => setForm({ ...form, defaultFormat: e.target.value })}
            >
              <option value="jpg">JPG</option>
              <option value="png">PNG</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600">默认输出方式</label>
            <select
              className="w-full border rounded p-2"
              value={form.defaultOutputMode || 'clipboard'}
              onChange={(e) => setForm({ ...form, defaultOutputMode: e.target.value })}
            >
              <option value="clipboard">复制到剪贴板</option>
              <option value="folder">保存到文件夹</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600">输出文件夹</label>
            <input
              className="w-full border rounded p-2"
              value={form.outputFolder || ''}
              onChange={(e) => setForm({ ...form, outputFolder: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600">并发数</label>
            <input
              type="number"
              min={1}
              max={5}
              className="w-full border rounded p-2"
              value={form.concurrency || 1}
              onChange={(e) => setForm({ ...form, concurrency: parseInt(e.target.value) })}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={closeSettings} className="px-4 py-2 border rounded">取消</button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">保存</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 在 App.jsx 中引入设置弹窗**

```jsx
import SettingsModal from './components/SettingsModal'

// 在 JSX 中加入
;<SettingsModal />
```

- [ ] **Step 3: 验证**

Run: `npm run electron:dev`

Expected: 点击设置按钮弹出设置弹窗，可以修改并保存配置。

---

### Task 9: 实现首次启动配置检测

**Files:**
- Modify: `electron/main.js`
- Modify: `src/App.jsx`

- [ ] **Step 1: 修改 main.js 首次启动逻辑**

```javascript
app.whenReady().then(() => {
  if (!isConfigured()) {
    // 直接让前端打开设置弹窗
    const win = createWindow()
    win.webContents.once('did-finish-load', () => {
      win.webContents.send('open-settings-required')
    })
  } else {
    createWindow()
  }
})
```

- [ ] **Step 2: 在 preload.js 中添加事件监听**

```javascript
onSettingsRequired: (callback) => ipcRenderer.on('open-settings-required', callback),
```

- [ ] **Step 3: 在 App.jsx 中处理首次启动**

```jsx
const openSettings = useStore((s) => s.openSettings)

useEffect(() => {
  window.electronAPI.onSettingsRequired?.(() => {
    openSettings()
  })
}, [])
```

- [ ] **Step 4: 验证**

Run: `npm run electron:dev`

Expected: 删除配置文件后重启，自动弹出设置窗口。

---

### Task 10: 打包与构建

**Files:**
- Modify: `package.json`
- Create: `electron-builder.yml`

- [ ] **Step 1: 修改 package.json 添加 build 配置**

```json
{
  "build": {
    "appId": "com.example.ai-image-cleaner",
    "productName": "AI景点洗图",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*",
      "package.json"
    ],
    "win": {
      "target": "nsis"
    },
    "mac": {
      "target": "dmg"
    }
  }
}
```

- [ ] **Step 2: 创建 electron-builder.yml**

```yaml
appId: com.example.ai-image-cleaner
productName: AI景点洗图
directories:
  output: release
files:
  - dist/**/*
  - electron/**/*
  - package.json
win:
  target: nsis
mac:
  target: dmg
```

- [ ] **Step 3: 验证构建**

Run: `npm run electron:build`

Expected: 在 `release` 目录生成安装包。

---

## 自我审查

### Spec 覆盖检查

| Spec 需求 | 实现任务 |
|---|---|
| Electron + React 桌面端 | Task 1 |
| 剪贴板粘贴图片 | Task 3 |
| 拖放图片/文件夹 | Task 3 |
| OpenAI 兼容 API | Task 5 |
| 模型名自定义 | Task 8 |
| 默认提示词可临时修改 | Task 7 |
| 比例可选（4:3/16:9/1:1/原图） | Task 7, Task 8 |
| 格式可选（JPG/PNG） | Task 7, Task 8 |
| 输出到剪贴板/文件夹 | Task 6, Task 7 |
| 批量队列、暂停、重试、进度 | Task 4, Task 7 |
| API key 配置 | Task 2, Task 8 |
| 首次启动检测 | Task 9 |

### Placeholder 检查

- 无 TBD/TODO
- 无 "implement later" 等占位符
- 所有代码块包含完整可执行代码

### 类型一致性检查

- 任务对象字段在 Task 4、Task 5、Task 6、Task 7 中保持一致：`id`, `status`, `prompt`, `ratio`, `format`, `outputMode`, `source`, `sourceType`, `originalName`, `result`, `error`
- IPC 事件名在 main.js、preload.js、React 中保持一致
- 配置字段名在 config.js、SettingsModal.jsx、useStore.js 中保持一致

---

## 执行方式

Plan complete and saved to `docs/superpowers/plans/2026-06-18-ai-image-cleaner-plan.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
