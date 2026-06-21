import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'

const statusMap = {
  pending: '等待处理',
  processing: '处理中',
  completed: '已完成',
  failed: '失败',
}

const statusColor = {
  pending: 'bg-[var(--text-muted)]',
  processing: 'bg-[var(--info)]',
  completed: 'bg-[var(--accent)]',
  failed: 'bg-[var(--danger)]',
}

function TaskThumbnail({ task }) {
  const [thumbnail, setThumbnail] = useState(null)

  useEffect(() => {
    if (task.sourceType === 'clipboard') {
      setThumbnail(`data:image/png;base64,${task.source}`)
    } else if (task.sourceType === 'file') {
      window.electronAPI.readFileThumbnail(task.source).then(setThumbnail)
    }
  }, [task.source, task.sourceType])

  return (
    <div className="w-14 h-14 rounded-lg bg-[var(--bg-tertiary)] flex-shrink-0 overflow-hidden border border-[var(--border)]">
      {thumbnail ? (
        <img src={thumbnail} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <svg className="w-6 h-6 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
          </svg>
        </div>
      )}
    </div>
  )
}

export default function QueueList() {
  const tasks = useStore((s) => s.tasks)
  const selectedTaskId = useStore((s) => s.selectedTaskId)
  const selectedTaskIds = useStore((s) => s.selectedTaskIds)
  const setSelectedTaskId = useStore((s) => s.setSelectedTaskId)
  const setSelectedTaskIds = useStore((s) => s.setSelectedTaskIds)
  const deleteTasks = useStore((s) => s.deleteTasks)
  const showToast = useStore((s) => s.showToast)

  const handleSelect = (e, task) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      const ids = selectedTaskIds.includes(task.id)
        ? selectedTaskIds.filter((id) => id !== task.id)
        : [...selectedTaskIds, task.id]
      setSelectedTaskIds(ids)
      if (!ids.includes(selectedTaskId)) {
        setSelectedTaskId(ids[ids.length - 1] || null)
      }
    } else if (e.shiftKey && selectedTaskId) {
      e.preventDefault()
      const lastIndex = tasks.findIndex((t) => t.id === selectedTaskId)
      const currentIndex = tasks.findIndex((t) => t.id === task.id)
      if (lastIndex === -1 || currentIndex === -1) return
      const start = Math.min(lastIndex, currentIndex)
      const end = Math.max(lastIndex, currentIndex)
      const rangeIds = tasks.slice(start, end + 1).map((t) => t.id)
      setSelectedTaskIds(rangeIds)
      setSelectedTaskId(task.id)
    } else {
      setSelectedTaskId(task.id)
      setSelectedTaskIds([task.id])
    }
  }

  const handleDelete = (e, taskId) => {
    e.stopPropagation()
    deleteTasks([taskId])
  }

  const handleBatchDelete = () => {
    if (selectedTaskIds.length === 0) return
    if (selectedTaskIds.some((id) => tasks.find((t) => t.id === id)?.status === 'processing')) {
      showToast('处理中的任务无法删除，请暂停后再操作')
      return
    }
    deleteTasks(selectedTaskIds)
    showToast(`已删除 ${selectedTaskIds.length} 个任务`)
  }

  const handleClearSelection = () => {
    setSelectedTaskId(null)
    setSelectedTaskIds([])
  }

  if (tasks.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-[var(--text-secondary)]">
        <div className="w-20 h-20 mb-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center">
          <svg className="w-10 h-10 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
          </svg>
        </div>
        <p className="text-base font-medium text-[var(--text-primary)] mb-1">暂无任务</p>
        <p className="text-sm text-center">粘贴图片或拖入图片/文件夹到下方区域<br />即可开始 AI 洗图</p>
      </div>
    )
  }

  const selectedCount = selectedTaskIds.length
  const isSelected = (taskId) => selectedTaskIds.includes(taskId)

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[var(--bg-primary)]">
      <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-wide">任务队列</h2>
        <div className="flex items-center gap-3">
          {selectedCount > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--accent)]">已选 {selectedCount} 个</span>
              <button
                onClick={handleBatchDelete}
                className="text-xs px-2 py-1 rounded-md bg-[var(--danger)]/10 text-[var(--danger)] hover:bg-[var(--danger)]/20 transition-colors"
              >
                批量删除
              </button>
              <button
                onClick={handleClearSelection}
                className="text-xs px-2 py-1 rounded-md bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                取消选择
              </button>
            </div>
          )}
          <span className="text-xs text-[var(--text-muted)]">{tasks.length} 个任务</span>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-3 space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={(e) => handleSelect(e, task)}
            className={`group flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              isSelected(task.id)
                ? 'bg-[var(--accent-glow)] border-[var(--accent)]'
                : 'bg-[var(--bg-secondary)] border-[var(--border)] hover:border-[rgba(255,255,255,0.16)]'
            }`}
          >
            <div className="relative flex-shrink-0">
              <TaskThumbnail task={task} />
              {selectedCount > 1 && isSelected(task.id) && (
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent)] flex items-center justify-center">
                  <svg className="w-2.5 h-2.5 text-[var(--bg-primary)]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate text-[var(--text-primary)]">
                {task.originalName}
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${statusColor[task.status]} ${task.status === 'processing' ? 'animate-pulse' : ''}`} />
                <span className="text-xs text-[var(--text-secondary)]">{statusMap[task.status]}</span>
              </div>
              {task.error && (
                <div className="text-xs text-[var(--danger)] mt-1 truncate">{task.error}</div>
              )}
            </div>
            {task.status === 'processing' && (
              <div className="w-5 h-5 border-2 border-[var(--info)] border-t-transparent rounded-full animate-spin" />
            )}
            <button
              onClick={(e) => handleDelete(e, task.id)}
              className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-all ml-1"
              title="删除任务"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
