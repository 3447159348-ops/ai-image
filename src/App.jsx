import { useEffect, useState } from 'react'

function App() {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    window.electronAPI.getConfig().then((config) => {
      console.log('配置:', config)
    })

    const unsubPaste = window.electronAPI.onImagePasted((_, base64) => {
      console.log('粘贴图片:', base64.slice(0, 50))
    })

    const unsubDrop = window.electronAPI.onFilesDropped((_, files) => {
      console.log('拖放文件:', files)
    })

    const unsubQueue = window.electronAPI.onQueueUpdate((_, updatedTasks) => {
      setTasks(updatedTasks)
      console.log('队列更新:', updatedTasks)
    })

    return () => {
      unsubPaste()
      unsubDrop()
      unsubQueue()
    }
  }, [])

  return (
    <div className="p-4 text-white">
      <h1>AI 景点洗图</h1>
      <p>任务数: {tasks.length}</p>
    </div>
  )
}

export default App
