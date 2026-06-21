import { useStore } from '../store/useStore'

function IconPlay({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

function IconPause({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  )
}

function IconRetry({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
    </svg>
  )
}

function IconClear({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </svg>
  )
}

function IconSettings({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84a.484.484 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.488.488 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.27.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
    </svg>
  )
}

export default function Toolbar() {
  const openSettings = useStore((s) => s.openSettings)
  const tasks = useStore((s) => s.tasks)
  const selectedTaskIds = useStore((s) => s.selectedTaskIds)
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)

  const pending = tasks.filter((t) => t.status === 'pending').length
  const processing = tasks.filter((t) => t.status === 'processing').length
  const completed = tasks.filter((t) => t.status === 'completed').length
  const failed = tasks.filter((t) => t.status === 'failed').length

  const total = tasks.length
  const done = completed + failed
  const progress = total > 0 ? Math.round((done / total) * 100) : 0
  const hasRunning = processing > 0 || pending > 0

  return (
    <div className="h-16 px-5 flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-secondary)] app-drag-region">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-[0_0_20px_var(--accent-glow)] no-drag">
          <svg className="w-5 h-5 text-[var(--bg-primary)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
          </svg>
        </div>
        <div>
          <h1 className="text-base font-bold tracking-wide">AI 景点洗图</h1>
          <p className="text-xs text-[var(--text-muted)]">粘贴或拖入图片，AI 自动消除人物车辆</p>
        </div>
      </div>

      <div className="flex-1 mx-8 max-w-md no-drag">
        {total > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>{hasRunning ? '处理中' : progress === 100 ? '全部完成' : '准备就绪'}</span>
              <span>{done}/{total} ({progress}%)</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-6 text-xs text-[var(--text-secondary)] mr-6">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--text-muted)]" />
          待处理 {pending}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--info)] animate-pulse" />
          处理中 {processing}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          完成 {completed}
        </div>
        {failed > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--danger)]" />
            失败 {failed}
          </div>
        )}
        {selectedTaskIds.length > 1 && (
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--warning)]" />
            已选 {selectedTaskIds.length}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 no-drag mr-[135px]">
        <button
          onClick={() => window.electronAPI.startQueue()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-[var(--bg-primary)] font-medium hover:bg-[var(--accent-hover)] transition-colors shadow-[0_0_20px_var(--accent-glow)]"
        >
          <IconPlay className="w-4 h-4" />
          开始
        </button>
        <button
          onClick={() => window.electronAPI.pauseQueue()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border)]"
        >
          <IconPause className="w-4 h-4" />
          暂停
        </button>
        <button
          onClick={() => window.electronAPI.retryFailed()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border)]"
        >
          <IconRetry className="w-4 h-4" />
          重试
        </button>
        <button
          onClick={() => window.electronAPI.clearCompleted()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border)]"
        >
          <IconClear className="w-4 h-4" />
          清空
        </button>
        <div className="w-px h-6 bg-[var(--border)] mx-1" />
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border)]"
          title="切换主题"
        >
          {theme === 'dark' ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12 20 8.69zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm0-10c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z" />
            </svg>
          )}
        </button>
        <button
          onClick={openSettings}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border)]"
        >
          <IconSettings className="w-4 h-4" />
          设置
        </button>
      </div>
    </div>
  )
}
