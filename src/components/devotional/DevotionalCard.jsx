import { useState, useEffect } from 'react'
import { pushBackHandler } from '@/lib/backHandlerStack'

// Card do devocional na tela Hoje. Ao tocar, abre um MODAL FLUTUANTE
// (mesmo padrao do leitor da Biblia) com botao de fechar (X).

function DevotionalModal({ open, onClose, devotional }) {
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

  // Botao voltar do Android fecha o devocional em vez de sair do app
  useEffect(() => {
    if (!open) return
    return pushBackHandler(onClose)
  }, [open, onClose])

  if (!open || !devotional) return null
  const paras = devotional.body.split('\n\n')

  return (
    <div className="fixed inset-0" style={{ zIndex:210 }}>
      <div onClick={onClose} className="absolute inset-0 transition-opacity duration-300"
        style={{ background:'rgba(var(--pd-text-rgb),0.5)', opacity: show?1:0, backdropFilter:'blur(2px)' }} />

      <div className="absolute inset-x-0 bottom-0 flex flex-col transition-transform duration-300"
        style={{ top:0, maxWidth:480, margin:'0 auto', background:'var(--pd-bg)',
          transform: show?'translateY(0)':'translateY(100%)', boxShadow:'0 -8px 40px rgba(var(--pd-text-rgb),0.2)' }}>

        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between gap-3"
          style={{ padding:'max(20px,env(safe-area-inset-top)) 16px 14px', background:'var(--pd-bg)', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
          <button onClick={onClose} className="flex items-center justify-center rounded-full active:scale-90 transition-transform"
            style={{ width:38, height:38, background:'rgba(var(--pd-green-rgb),0.08)', border:'none', cursor:'pointer', flexShrink:0 }} aria-label="Fechar devocional">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--pd-green)" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <div className="flex-1 text-center min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color:'var(--pd-gold)', fontFamily:"'Lora',serif", letterSpacing:'0.05em' }}>DEVOCIONAL DE HOJE</p>
            <h2 className="text-sm font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{devotional.author} <span style={{ fontWeight:400, opacity:0.65 }}>(inspirado)</span></h2>
          </div>
          <div style={{ width:38, flexShrink:0 }} />
        </div>

        {/* Conteudo rolavel */}
        <div className="flex-1 overflow-y-auto" style={{ overscrollBehavior:'contain' }}>
          <div className="px-5 pt-5 pb-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', color:'var(--pd-bg)', fontSize:20 }}>✝</div>
              <div>
                <p className="text-sm font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{devotional.author} <span style={{ fontWeight:400, opacity:0.65 }}>(inspirado)</span></p>
                <p className="text-xs" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green)', opacity:0.8 }}>{devotional.source} · {devotional.year}</p>
              </div>
            </div>

            <div className="mb-4 px-4 py-3 rounded-xl text-sm italic" style={{ background:'rgba(var(--pd-gold-rgb),0.15)', fontFamily:"'Lora',serif", color:'var(--pd-brown-dark)', borderLeft:'3px solid var(--pd-gold)' }}>{devotional.verse}</div>

            <h3 className="text-xl font-bold mb-4 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>"{devotional.title}"</h3>

            <div className="text-base leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', opacity:0.92 }}>
              {paras.map((p, i) => <p key={i} className={i>0?'mt-4':''}>{p}</p>)}
            </div>

            {devotional.prayer && (
              <div className="mt-6 p-4 rounded-2xl text-sm italic leading-relaxed" style={{ background:'rgba(var(--pd-green-rgb),0.08)', fontFamily:"'Lora',serif", color:'var(--pd-green)', borderLeft:'3px solid var(--pd-green)' }}>
                🙏 <strong>Oração:</strong> {devotional.prayer}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DevotionalCard({ devotional }) {
  const [open, setOpen] = useState(false)
  if (!devotional) return null

  return (
    <div className="mx-4 mb-5">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className="w-0.5 h-4 rounded-full" style={{ background:'var(--pd-gold)' }} />
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--pd-green)' }}>Devocional de Hoje</span>
      </div>

      {/* Card-resumo que abre o modal */}
      <button onClick={() => setOpen(true)}
        className="w-full text-left rounded-3xl overflow-hidden active:scale-99 transition-all duration-200"
        style={{ background:'linear-gradient(135deg,var(--pd-cream),var(--pd-cream-2))', border:'1px solid rgba(var(--pd-gold-rgb),0.25)', boxShadow:'0 4px 24px rgba(var(--pd-green-rgb),0.08)', cursor:'pointer' }}>
        <div className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', color:'var(--pd-bg)' }}>✝</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{devotional.author} <span style={{ fontWeight:400, opacity:0.65 }}>(inspirado)</span></p>
              <p className="text-xs truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green)', opacity:0.8 }}>{devotional.source} · {devotional.year}</p>
            </div>
          </div>
          <h3 className="text-base font-bold mb-2 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>"{devotional.title}"</h3>
          {/* Previa do texto (algumas linhas), o resto abre no modal */}
          <p className="text-sm leading-relaxed mb-3" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', opacity:0.85,
            display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
            {devotional.body.split('\n\n')[0]}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold" style={{ color:'var(--pd-green)', fontFamily:"'Lora',serif" }}>Continuar lendo</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--pd-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}><path d="M9 18l6-6-6-6"/></svg>
          </div>
        </div>
      </button>

      <DevotionalModal open={open} onClose={() => setOpen(false)} devotional={devotional} />
    </div>
  )
}
