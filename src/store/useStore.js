import { create } from 'zustand'

export const useStore = create((set, get) => ({
  tasks: [],
  config: null,
  selectedTaskId: null,
  selectedTaskIds: [],
  isSettingsOpen: false,
  toast: null,
  previewImage: null,
  theme: 'dark',

  setTasks: (tasks) => set({ tasks }),
  setConfig: (config) => set({ config }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  setSelectedTaskIds: (ids) => set({ selectedTaskIds: ids }),
  setPreviewImage: (src) => set({ previewImage: src }),
  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
    window.electronAPI?.setTitleBarOverlay?.(
      theme === 'dark'
        ? { color: '#181b21', symbolColor: '#9aa3b2' }
        : { color: '#ffffff', symbolColor: '#5a6270' }
    )
    set({ theme })
  },
  initTheme: () => {
    const saved = localStorage.getItem('theme') || 'dark'
    document.documentElement.setAttribute('data-theme', saved)
    window.electronAPI?.setTitleBarOverlay?.(
      saved === 'dark'
        ? { color: '#181b21', symbolColor: '#9aa3b2' }
        : { color: '#ffffff', symbolColor: '#5a6270' }
    )
    set({ theme: saved })
  },
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  showToast: (message) => {
    set({ toast: message })
    clearTimeout(get()._toastTimer)
    const timer = setTimeout(() => set({ toast: null }), 3000)
    set({ _toastTimer: timer })
  },

  updateTask: (taskId, field, value) => {
    set({
      tasks: get().tasks.map((t) => (t.id === taskId ? { ...t, [field]: value } : t)),
    })
  },

  updateTasks: (taskIds, updates) => {
    set({
      tasks: get().tasks.map((t) =>
        taskIds.includes(t.id) ? { ...t, ...updates } : t
      ),
    })
  },

  deleteTasks: async (taskIds) => {
    for (const taskId of taskIds) {
      await window.electronAPI.deleteTask(taskId)
    }
    set((state) => ({
      selectedTaskId:
        state.selectedTaskId && taskIds.includes(state.selectedTaskId)
          ? null
          : state.selectedTaskId,
      selectedTaskIds: state.selectedTaskIds.filter((id) => !taskIds.includes(id)),
    }))
  },

  addFiles: async (files) => {
    const { config } = get()
    const tasks = files.map((file) => ({
      source: file,
      sourceType: 'file',
      originalName: typeof file === 'string' ? file.split(/[\\/]/).pop() : 'pasted.png',
      prompt: config?.defaultPrompt || '',
      ratio: config?.defaultRatio || '4:3',
      format: config?.defaultFormat || 'jpg',
      outputMode: config?.defaultOutputMode || 'folder',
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