const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // 配置
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),

  // 图片输入
  onImagePasted: (callback) => {
    ipcRenderer.on('image-pasted', callback)
    return () => ipcRenderer.removeListener('image-pasted', callback)
  },
  __notifyDrop: (paths) => ipcRenderer.invoke('notify-drop', paths),
  onFilesDropped: (callback) => {
    ipcRenderer.on('files-dropped', callback)
    return () => ipcRenderer.removeListener('files-dropped', callback)
  },

  // 任务队列
  addTasks: (tasks) => ipcRenderer.invoke('add-tasks', tasks),
  startQueue: () => ipcRenderer.invoke('start-queue'),
  pauseQueue: () => ipcRenderer.invoke('pause-queue'),
  retryFailed: () => ipcRenderer.invoke('retry-failed'),
  clearCompleted: () => ipcRenderer.invoke('clear-completed'),
  onQueueUpdate: (callback) => {
    ipcRenderer.on('queue-update', callback)
    return () => ipcRenderer.removeListener('queue-update', callback)
  },

  // 输出
  copyImageToClipboard: (imageData) => ipcRenderer.invoke('copy-image-to-clipboard', imageData),
  saveImage: (data) => ipcRenderer.invoke('save-image', data),
})
