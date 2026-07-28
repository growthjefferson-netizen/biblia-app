// src/components/ui/FocusOverlay.jsx
import { useEffect, useState } from 'react'
import { pushBackHandler } from '@/lib/backHandlerStack'

/**
 * Popup de tela cheia que desliza de baixo pra cima — mesmo padrao visual
 * do modal de devocional/leitura. Usado pelos atalhos de "Acesso rápido"
 * do Perfil (Diário, Plano, Apoiar), pra abrir sem sair da tela atual.
 */
export default function FocusOverlay({ open, onClose, label, title, accent = 'var(--pd-green)', children }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      requestAnimationFrame(() => setShow(true))
    } else {
      setShow(false)
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    if (!open) return
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])

  // Botao voltar do Android fecha o popup em vez de sair do app/voltar de tela
  useEffect(() => {
    if (!open) return
    return pushBackHandler(onClose)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0" style={{ zIndex:250 }}>
      <div onClick={onClose} className="absolute inset-0 transition-opacity duration-300"
        style={{ background:'rgba(var(--pd-text-rgb),0.5)', opacity: show?1:0, backdropFilter:'blur(2px)' }} />

      <div className="absolute inset-x-0 bottom-0 flex flex-col transition-transform duration-300"
        style={{ top:0, maxWidth:480, margin:'0 auto', background:'var(--pd-bg)',
          transform: show?'translateY(0)':'translateY(100%)', boxShadow:'0 -8px 40px rgba(var(--pd-text-rgb),0.2)' }}
        onClick={(e) => e.stopPropagation()}>

        {/* Header fixo */}
        <header
          className="flex items-center justify-between gap-3 flex-shrink-0"
          style={{
            padding: 'max(20px, env(safe-area-inset-top)) 16px 14px',
            background: 'linear-gradient(180deg, var(--pd-cream) 0%, var(--pd-bg) 100%)',
            borderBottom: '1px solid rgba(var(--pd-green-rgb),0.08)',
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
                <p className="text-sm font-bold truncate" style={{ fontFamily: "'Lora', serif", color: 'var(--pd-text)' }}>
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
              background: 'rgba(var(--pd-green-rgb),0.08)',
              color: 'var(--pd-green)',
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
        <div className="flex-1 overflow-y-auto" style={{ overscrollBehavior:'contain', paddingBottom: 'max(32px, env(safe-area-inset-bottom))' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
