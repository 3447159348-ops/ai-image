import { useEffect } from 'react'

function App() {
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

    return () => {
      unsubPaste()
      unsubDrop()
    }
  }, [])

  return <div className="p-4 text-white">AI 景点洗图</div>
}

export default App
