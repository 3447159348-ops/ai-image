import { useEffect } from 'react'

function App() {
  useEffect(() => {
    window.electronAPI.getConfig().then((config) => {
      console.log('配置:', config)
    })
  }, [])

  return <div className="p-4 text-white">AI 景点洗图</div>
}

export default App
