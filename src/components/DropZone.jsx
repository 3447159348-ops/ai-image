import { useState, useEffect } from 'react'

export default function DropZone() {
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const onDragEnter = (e) => {
      e.preventDefault()
      setIsDragging(true)
    }
    const onDragOver = (e) => {
      e.preventDefault()
    }
    const onDragLeave = (e) => {
      e.preventDefault()
      // Only clear when leaving the window entirely, not a child element
      if (!e.relatedTarget || e.relatedTarget === document.body) {
        setIsDragging(false)
      }
    }
    const onDrop = (e) => {
      e.preventDefault()
      setIsDragging(false)
    }

    document.addEventListener('dragenter', onDragEnter)
    document.addEventListener('dragover', onDragOver)
    document.addEventListener('dragleave', onDragLeave)
    document.addEventListener('drop', onDrop)

    return () => {
      document.removeEventListener('dragenter', onDragEnter)
      document.removeEventListener('dragover', onDragOver)
      document.removeEventListener('dragleave', onDragLeave)
      document.removeEventListener('drop', onDrop)
    }
  }, [])

  return (
    <div className="h-24 px-5 flex items-center justify-center border-t border-[var(--border)] bg-[var(--bg-secondary)]">
      <div
        className={`w-full h-16 rounded-2xl border-2 border-dashed flex items-center justify-center gap-3 transition-all duration-200 ${
          isDragging
            ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-glow)] scale-[1.01] shadow-[0_0_24px_var(--accent-glow)]'
            : 'border-[var(--border)] bg-[var(--bg-tertiary)]/50 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)]'
        }`}
      >
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
        </svg>
        <div className="text-sm">
          <span className="font-medium text-[var(--text-primary)]">粘贴图片</span>
          <span className="mx-2 text-[var(--text-muted)]">或</span>
          <span className="font-medium text-[var(--text-primary)]">拖入图片/文件夹</span>
          <span className="ml-2 text-xs text-[var(--text-muted)]">
            {isDragging ? '松开即可导入' : '到此处开始处理'}
          </span>
        </div>
      </div>
    </div>
  )
}