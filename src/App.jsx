import { useEffect } from 'react'
import { useStore } from './store/useStore'
import Toolbar from './components/Toolbar'
import QueueList from './components/QueueList'
import ParamsPanel from './components/ParamsPanel'
import DropZone from './components/DropZone'
import SettingsModal from './components/SettingsModal'
import PreviewModal from './components/PreviewModal'

function App() {
  const setTasks = useStore((s) => s.setTasks)
  const setConfig = useStore((s) => s.setConfig)
  const addFiles = useStore((s) => s.addFiles)
  const addClipboardImage = useStore((s) => s.addClipboardImage)
  const openSettings = useStore((s) => s.openSettings)
  const showToast = useStore((s) => s.showToast)
  const toast = useStore((s) => s.toast)
  const initTheme = useStore((s) => s.initTheme)

  useEffect(() => {
    initTheme()
    window.electronAPI.getConfig().then(setConfig)

    const unsubPaste = window.electronAPI.onImagePasted((_, base64) => {
      addClipboardImage(base64)
    })

    const unsubDrop = window.electronAPI.onFilesDropped((_, files) => {
      addFiles(files)
    })

    const unsubQueue = window.electronAPI.onQueueUpdate((_, tasks) => {
      setTasks(tasks)
    })

    const unsubSettings = window.electronAPI.onSettingsRequired(() => {
      openSettings()
    })

    const unsubPasteFail = window.electronAPI.onPasteNoImage(() => {
      showToast('剪贴板中没有图片，请先复制一张图片')
    })

    return () => {
      unsubPaste()
      unsubDrop()
      unsubQueue()
      unsubSettings()
      unsubPasteFail()
    }
  }, [])

  return (
    <div className="flex flex-col h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <QueueList />
        <ParamsPanel />
      </div>
      <DropZone />
      <SettingsModal />
      <PreviewModal />
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)] text-sm text-[var(--text-secondary)] shadow-2xl animate-[fadeIn_0.2s_ease-out] z-50">
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
