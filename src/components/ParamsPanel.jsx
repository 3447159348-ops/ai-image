import { useStore } from '../store/useStore'

export default function ParamsPanel() {
  const tasks = useStore((s) => s.tasks)
  const selectedTaskId = useStore((s) => s.selectedTaskId)
  const selectedTaskIds = useStore((s) => s.selectedTaskIds)
  const config = useStore((s) => s.config)
  const updateTask = useStore((s) => s.updateTask)
  const updateTasks = useStore((s) => s.updateTasks)
  const setPreviewImage = useStore((s) => s.setPreviewImage)
  const showToast = useStore((s) => s.showToast)
  const task = tasks.find((t) => t.id === selectedTaskId)
  const selectedCount = selectedTaskIds.length

  if (!task && selectedCount === 0) {
    return (
      <div className="w-[340px] flex flex-col items-center justify-center p-8 border-l border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-muted)]">
        <div className="w-16 h-16 mb-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[var(--text-secondary)]">选择左侧任务</p>
        <p className="text-xs mt-1 text-center">查看/编辑参数和预览结果</p>
      </div>
    )
  }

  const isBatch = selectedCount > 1 && selectedTaskIds.includes(task?.id)

  const updateField = (field, value) => {
    if (isBatch) {
      updateTasks(selectedTaskIds, { [field]: value })
    } else if (task) {
      updateTask(task.id, field, value)
    }
  }

  const getValue = (field) => {
    if (!task) return ''
    if (isBatch) {
      const values = new Set(tasks.filter((t) => selectedTaskIds.includes(t.id)).map((t) => t[field]))
      return values.size === 1 ? task[field] : ''
    }
    return task[field]
  }

  const displayName = isBatch ? `已选择 ${selectedCount} 个任务` : task?.originalName

  const handleCopy = async () => {
    if (!task?.result?.imageDataUrl) return
    try {
      await window.electronAPI.copyImageToClipboard({
        imageDataUrl: task.result.imageDataUrl,
        ratio: task.ratio,
        format: task.format,
      })
      showToast('已复制到剪贴板')
    } catch (e) {
      showToast('复制失败：' + e.message)
    }
  }

  const handleSave = async () => {
    if (!task?.result?.imageDataUrl) return
    try {
      const path = await window.electronAPI.saveImage({
        imageDataUrl: task.result.imageDataUrl,
        ratio: task.ratio,
        format: task.format,
        outputFolder: config?.outputFolder,
        originalName: task.originalName,
      })
      showToast(`已保存到 ${path}`)
    } catch (e) {
      showToast('保存失败：' + e.message)
    }
  }

  return (
    <div className="w-[340px] flex flex-col border-l border-[var(--border)] bg-[var(--bg-secondary)]">
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <h2 className="text-sm font-bold tracking-wide">任务参数</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{displayName}</p>
      </div>

      <div className="flex-1 overflow-auto p-5 space-y-5">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            提示词 {isBatch && <span className="text-[var(--accent)]">(批量修改)</span>}
          </label>
          <textarea
            className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all resize-none"
            rows={4}
            value={getValue('prompt')}
            placeholder={isBatch ? '留空则保持各自原值' : '描述你想要的图片效果...'}
            onChange={(e) => updateField('prompt', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">输出比例</label>
            <select
              className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
              value={getValue('ratio')}
              onChange={(e) => updateField('ratio', e.target.value)}
            >
              <option value="4:3">4:3</option>
              <option value="16:9">16:9</option>
              <option value="1:1">1:1</option>
              <option value="original">原图比例</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">输出格式</label>
            <select
              className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
              value={getValue('format')}
              onChange={(e) => updateField('format', e.target.value)}
            >
              <option value="jpg">JPG</option>
              <option value="png">PNG</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">输出方式</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              disabled={!task?.result?.imageDataUrl}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                task?.result?.imageDataUrl
                  ? 'bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  : 'bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-muted)] cursor-not-allowed opacity-60'
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z" />
              </svg>
              复制到剪贴板
            </button>
            <button
              onClick={handleSave}
              disabled={!task?.result?.imageDataUrl}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                task?.result?.imageDataUrl
                  ? 'bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  : 'bg-[var(--bg-primary)] border-[var(--border)] text-[var(--text-muted)] cursor-not-allowed opacity-60'
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
              </svg>
              保存到文件夹
            </button>
          </div>
        </div>

        {!isBatch && task && task.status !== 'processing' && task.status !== 'pending' && (
          <button
            onClick={async () => {
              await window.electronAPI.resetTask(task.id)
              await window.electronAPI.startQueue()
            }}
            disabled={task.status === 'processing'}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
            </svg>
            重新生成
          </button>
        )}

        {!isBatch && task?.result?.imageDataUrl && (
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">处理结果</label>
            <div
              className="rounded-xl border border-[var(--border)] overflow-hidden bg-[var(--bg-primary)] cursor-zoom-in"
              onClick={() => setPreviewImage(task.result.imageDataUrl)}
            >
              <img src={task.result.imageDataUrl} className="w-full" alt="result" />
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-[var(--border)]">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>来源</span>
            <span className="text-[var(--text-secondary)]">
              {isBatch ? '多个来源' : task?.sourceType === 'clipboard' ? '剪贴板' : '文件'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}