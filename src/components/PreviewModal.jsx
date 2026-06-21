import { useStore } from '../store/useStore'

export default function PreviewModal() {
  const previewImage = useStore((s) => s.previewImage)
  const setPreviewImage = useStore((s) => s.setPreviewImage)

  if (!previewImage) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-8"
      onClick={() => setPreviewImage(null)}
    >
      <div className="relative max-w-full max-h-full">
        <img
          src={previewImage}
          alt="preview"
          className="max-w-full max-h-[90vh] object-contain rounded-xl"
          onClick={(e) => e.stopPropagation()}
        />
        <button
          onClick={() => setPreviewImage(null)}
          className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm flex items-center gap-1 transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
          关闭
        </button>
      </div>
    </div>
  )
}
