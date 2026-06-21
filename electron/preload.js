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
  deleteTask: (taskId) => ipcRenderer.invoke('delete-task', taskId),
  resetTask: (taskId) => ipcRenderer.invoke('reset-task', taskId),
  onQueueUpdate: (callback) => {
    ipcRenderer.on('queue-update', callback)
    return () => ipcRenderer.removeListener('queue-update', callback)
  },

  // 输出
  copyImageToClipboard: (imageData) => ipcRenderer.invoke('copy-image-to-clipboard', imageData),
  saveImage: (data) => ipcRenderer.invoke('save-image', data),
  pickOutputFolder: () => ipcRenderer.invoke('pick-output-folder'),
  readFileThumbnail: (filePath) => ipcRenderer.invoke('read-file-thumbnail', filePath),

  // 首次启动
  onSettingsRequired: (callback) => {
    ipcRenderer.on('open-settings-required', callback)
    return () => ipcRenderer.removeListener('open-settings-required', callback)
  },

  // 粘贴反馈
  onPasteNoImage: (callback) => {
    ipcRenderer.on('paste-no-image', callback)
    return () => ipcRenderer.removeListener('paste-no-image', callback)
  },

  // 标题栏
  setTitleBarOverlay: (options) => ipcRenderer.invoke('set-title-bar-overlay', options),
})