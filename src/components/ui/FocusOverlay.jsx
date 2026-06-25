// src/components/ui/FocusOverlay.jsx
import { useEffect } from 'react'

/**
 * Tela cheia de foco que desliza de baixo pra cima.
 * Usada para leitura imersiva do devocional e da Bíblia.
 */
export default function FocusOverlay({ open, onClose, label, title, accent = '#4A5D4E', children }) {
  // Bloqueia o scroll do body enquanto aberto + fecha com ESC
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] animate-overlay"
      style={{ background: 'rgba(45,45,45,0.45)', backdropFilter: 'blur(2px)' }}
      onClick={onClose}
    >
      <div
        className="absolute inset-x-0 bottom-0 top-0 mx-auto flex flex-col animate-slide-up"
        style={{ maxWidth: 480, background: '#FDFBF7' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header fixo */}
        <header
          className="flex items-center justify-between flex-shrink-0"
          style={{
            padding: 'max(20px, env(safe-area-inset-top)) 18px 14px',
            background: 'linear-gradient(180deg, #f5f0e8 0%, #FDFBF7 100%)',
            borderBottom: '1px solid rgba(74,93,78,0.08)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-0.5 h-4 rounded-full flex-shrink-0" style={{ background: accent }} />
            <div className="min-w-0">
              {label && (
                <p className="text-xs font-bold tracking-widest uppercase truncate" style={{ color: accent }}>
                  {label}
                </p>
              )}
              {title && (
                <p className="text-sm font-bold truncate" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
                  {title}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-full flex-shrink-0 transition-all active:scale-90"
            style={{
              width: 38,
              height: 38,
              background: 'rgba(74,93,78,0.08)',
              color: '#4A5D4E',
              border: 'none',
              cursor: 'pointer',
              fontSize: 18,
            }}
            aria-label="Fechar"
          >
            ✕
          </button>
        </header>

        {/* Conteúdo rolável */}
        <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
