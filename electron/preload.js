const { contextBridge, ipcRenderer } = require('electron')
const { collectImageFiles } = require('./utils/image-input')

let dropCallback = null

contextBridge.exposeInMainWorld('electronAPI', {
  // 配置
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),

  // 图片输入
  onImagePasted: (callback) => {
    const wrapped = (_, data) => callback(data)
    ipcRenderer.on('image-pasted', wrapped)
    return () => ipcRenderer.removeListener('image-pasted', wrapped)
  },
  onFilesDropped: (callback) => {
    const wrapped = (_, data) => callback(data)
    dropCallback = wrapped
    return () => { if (dropCallback === wrapped) dropCallback = null }
  },

  // 任务队列
  addTasks: (tasks) => ipcRenderer.invoke('add-tasks', tasks),
  startQueue: () => ipcRenderer.invoke('start-queue'),
  pauseQueue: () => ipcRenderer.invoke('pause-queue'),
  retryFailed: () => ipcRenderer.invoke('retry-failed'),
  clearCompleted: () => ipcRenderer.invoke('clear-completed'),
  onQueueUpdate: (callback) => {
    const wrapped = (_, data) => callback(data)
    ipcRenderer.on('queue-update', wrapped)
    return () => ipcRenderer.removeListener('queue-update', wrapped)
  },

  // 输出
  copyImageToClipboard: (imageData) => ipcRenderer.invoke('copy-image-to-clipboard', imageData),
  saveImage: (data) => ipcRenderer.invoke('save-image', data),

  __filesDropped: (files) => {
    if (dropCallback) dropCallback(files)
  },
})
