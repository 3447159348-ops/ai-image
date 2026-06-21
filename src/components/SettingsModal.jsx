import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'

export default function SettingsModal() {
  const { config, isSettingsOpen, closeSettings, setConfig } = useStore()
  const [form, setForm] = useState(config || {})

  useEffect(() => {
    if (config) setForm(config)
  }, [config, isSettingsOpen])

  if (!isSettingsOpen || !config) return null

  const handleSave = async () => {
    await window.electronAPI.setConfig(form)
    setConfig(form)
    closeSettings()
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-[520px] max-h-[90vh] rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">设置</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">配置 API 和默认处理参数</p>
          </div>
          <button
            onClick={closeSettings}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-5">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] mb-3">快捷键</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">粘贴图片</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[var(--bg-tertiary)] border border-[var(--border)] text-xs text-[var(--text-primary)]">Ctrl + V</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">开始处理</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[var(--bg-tertiary)] border border-[var(--border)] text-xs text-[var(--text-primary)]">点击开始按钮</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">多选任务</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[var(--bg-tertiary)] border border-[var(--border)] text-xs text-[var(--text-primary)]">Ctrl + 点击</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">连续选择</span>
                <kbd className="px-2 py-0.5 rounded-md bg-[var(--bg-tertiary)] border border-[var(--border)] text-xs text-[var(--text-primary)]">Shift + 点击</kbd>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">API 配置</h3>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">API Base URL</label>
              <input
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                value={form.apiBaseUrl || ''}
                onChange={(e) => setForm({ ...form, apiBaseUrl: e.target.value })}
                placeholder="https://api.openai.com/v1"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">API Key</label>
              <input
                type="password"
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                value={form.apiKey || ''}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                placeholder="sk-..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">服务商</label>
              <select
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
                value={form.provider || 'agnes'}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
              >
                <option value="agnes">Agnes (extra_body)</option>
                <option value="openai">OpenAI / 兼容 (标准 Images API)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">模型名</label>
              <input
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                value={form.model || ''}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="如 gpt-image-1 / agnes-image-2.1-flash"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">默认参数</h3>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">默认提示词</label>
              <textarea
                className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all resize-none"
                rows={3}
                value={form.defaultPrompt || ''}
                onChange={(e) => setForm({ ...form, defaultPrompt: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">默认比例</label>
                <select
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
                  value={form.defaultRatio || '4:3'}
                  onChange={(e) => setForm({ ...form, defaultRatio: e.target.value })}
                >
                  <option value="4:3">4:3</option>
                  <option value="16:9">16:9</option>
                  <option value="1:1">1:1</option>
                  <option value="original">原图比例</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">默认格式</label>
                <select
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
                  value={form.defaultFormat || 'jpg'}
                  onChange={(e) => setForm({ ...form, defaultFormat: e.target.value })}
                >
                  <option value="jpg">JPG</option>
                  <option value="png">PNG</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">默认输出方式</label>
                <select
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all appearance-none"
                  value={form.defaultOutputMode || 'clipboard'}
                  onChange={(e) => setForm({ ...form, defaultOutputMode: e.target.value })}
                >
                  <option value="clipboard">复制到剪贴板</option>
                  <option value="folder">保存到文件夹</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">并发数（1-5）</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-all"
                  value={form.concurrency || 1}
                  onChange={(e) => setForm({ ...form, concurrency: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">输出文件夹</label>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
                  value={form.outputFolder || ''}
                  onChange={(e) => setForm({ ...form, outputFolder: e.target.value })}
                />
                <button
                  type="button"
                  onClick={async () => {
                    const folder = await window.electronAPI.pickOutputFolder()
                    if (folder) setForm({ ...form, outputFolder: folder })
                  }}
                  className="px-3 py-2 rounded-xl border border-[var(--border)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--border)] flex justify-end gap-3 bg-[var(--bg-secondary)]">
          <button
            onClick={closeSettings}
            className="px-5 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--bg-primary)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors shadow-[0_0_20px_var(--accent-glow)]"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  )
}
