import { useEffect, useState, useRef } from 'react'
import VerseItem from './VerseItem'
import { pushBackHandler } from '@/lib/backHandlerStack'

// Leitor de texto biblico em TELA CHEIA, UM CAPITULO POR VEZ.
// - Navegacao com botoes ‹ anterior / proximo ›
// - Cada capitulo precisa de alguns segundos de leitura para contar como "lido"
// - So depois de ler todos os capitulos o botao "Concluir" libera (controlado no pai)

const SECONDS_TO_READ = 5 // segundos de permanencia para marcar capitulo como lido

function SkeletonReader() {
  return (
    <div className="p-5">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="flex gap-3 mb-4 animate-pulse">
          <div className="w-4 h-4 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
          <div className="flex-1 space-y-2">
            <div className="h-3 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)', width:'95%' }} />
            <div className="h-3 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)', width:'78%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function BibleReaderModal({
  open, onClose, dayTitle, dayNumber,
  chapters, loading, error, fontScale=1,
  highlights, annotations, onToggleHighlight, onSaveAnnotation,
  onFontDown, onFontUp,
  readChapters, onChapterRead,
}) {
  const [show, setShow] = useState(false)
  const [idx, setIdx] = useState(0)        // capitulo atual
  const [timeOk, setTimeOk] = useState(false)
  const [scrolledEnd, setScrolledEnd] = useState(false)
  const scrollRef = useRef(null)

  const total = chapters.length
  const current = chapters[idx]
  const isRead = !!(readChapters && readChapters[idx])

  // Animacao de entrada + trava scroll do fundo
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

  // Ao abrir, comeca no primeiro capitulo nao lido (ou no primeiro)
  useEffect(() => {
    if (open && chapters.length) {
      const firstUnread = chapters.findIndex((_, i) => !(readChapters && readChapters[i]))
      setIdx(firstUnread === -1 ? 0 : firstUnread)
    }
  }, [open, chapters.length])

  // Ao ENTRAR num capitulo novo (idx muda) — e so nesse caso — volta ao topo
  // e zera as condicoes visuais. Depende so de [open, idx, current]: NAO pode
  // depender de isRead, senao quando o capitulo e marcado como lido (no meio
  // da propria leitura, perto do fim) o efeito reroda e arranca o scroll de
  // volta pro topo sozinho, no meio da leitura.
  useEffect(() => {
    setTimeOk(false)
    setScrolledEnd(false)
    if (!open || !current) return
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = 0
  }, [open, idx, current])

  // NUCLEO DA LEITURA: acompanha tempo + scroll do capitulo atual pra marcar
  // como lido. So OBSERVA — nunca mexe na posicao do scroll.
  useEffect(() => {
    if (!open || !current || isRead) return
    const el = scrollRef.current
    if (!el) return

    let localTime = false
    let localScroll = false
    let marked = false

    function tryMark() {
      if (marked) return
      if (localTime && localScroll) {
        marked = true
        onChapterRead && onChapterRead(idx)
      }
    }

    // Condicao TEMPO (5s neste capitulo)
    const timer = setTimeout(() => { localTime = true; setTimeOk(true); tryMark() }, SECONDS_TO_READ * 1000)

    // Condicao SCROLL — medida so depois do DOM renderizar o capitulo novo
    function checkScroll() {
      const canScroll = el.scrollHeight > el.clientHeight + 12
      if (!canScroll) {
        localScroll = true; setScrolledEnd(true); tryMark()
      } else {
        const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 24
        if (atEnd) { localScroll = true; setScrolledEnd(true); tryMark() }
      }
    }
    // mede a "cabe na tela" so apos render estavel (capitulo novo ja montado)
    const measureTimer = setTimeout(checkScroll, 500)
    el.addEventListener('scroll', checkScroll, { passive: true })

    return () => {
      clearTimeout(timer)
      clearTimeout(measureTimer)
      el.removeEventListener('scroll', checkScroll)
    }
  }, [open, idx, current, isRead])

  // Fecha com ESC
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])

  // Botao voltar do Android fecha o leitor em vez de sair do app
  useEffect(() => {
    if (!open) return
    return pushBackHandler(onClose)
  }, [open, onClose])

  function goTo(newIdx) {
    if (newIdx < 0 || newIdx >= total) return
    setIdx(newIdx)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  if (!open) return null

  const allRead = chapters.length > 0 && chapters.every((_, i) => readChapters && readChapters[i])

  return (
    <div className="fixed inset-0" style={{ zIndex:200 }}>
      <div onClick={onClose} className="absolute inset-0 transition-opacity duration-300"
        style={{ background:'rgba(var(--pd-text-rgb),0.5)', opacity: show?1:0, backdropFilter:'blur(2px)' }} />

      <div className="absolute inset-x-0 bottom-0 flex flex-col transition-transform duration-300"
        style={{ top:0, maxWidth:480, margin:'0 auto', background:'var(--pd-bg)',
          transform: show?'translateY(0)':'translateY(100%)', boxShadow:'0 -8px 40px rgba(var(--pd-text-rgb),0.2)' }}>

        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between gap-3"
          style={{ padding:'max(20px,env(safe-area-inset-top)) 16px 14px', background:'var(--pd-bg)', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
          <button onClick={onClose} className="flex items-center justify-center rounded-full active:scale-90 transition-transform"
            style={{ width:38, height:38, background:'rgba(var(--pd-green-rgb),0.08)', border:'none', cursor:'pointer', flexShrink:0 }} aria-label="Fechar leitura">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--pd-green)" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <div className="flex-1 text-center min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>Dia {dayNumber} · {dayTitle}</p>
            <h2 className="text-sm font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{current ? `${current.book} ${current.chapter}` : ''}</h2>
          </div>
          {/* Espacador para manter o titulo centralizado (mesma largura do botao fechar) */}
          <div style={{ width:38, flexShrink:0 }} />
        </div>

        {/* Indicador de progresso dos capitulos do dia */}
        {total > 1 && (
          <div className="flex-shrink-0 flex items-center justify-center gap-1.5 py-2.5" style={{ background:'rgba(var(--pd-cream-rgb),0.5)', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.06)' }}>
            {chapters.map((_, i) => (
              <div key={i} className="rounded-full transition-all duration-300" style={{
                width: i===idx?20:7, height:7,
                background: (readChapters && readChapters[i]) ? 'var(--pd-green)' : i===idx ? 'var(--pd-gold)' : 'rgba(var(--pd-green-rgb),0.18)' }} />
            ))}
          </div>
        )}

        {/* Conteudo do capitulo atual */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto" style={{ overscrollBehavior:'contain' }}>
          {loading ? <SkeletonReader />
            : error ? (
              <div className="mx-4 my-8 rounded-3xl p-6 text-center" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-brown-rgb),0.2)' }}>
                <div className="text-3xl mb-2">📖</div>
                <p className="text-sm" style={{ fontFamily:"'Lora',serif", color:'var(--pd-brown)' }}>{error}</p>
              </div>
            ) : current ? (
              <div className="px-2 pb-28" style={{ fontSize:`${fontScale}rem` }}>
                {/* Titulo do capitulo — NO FLUXO, nao sobrepoe mais */}
                <div className="px-4 pt-5 pb-3 mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-0.5 rounded-full" style={{ height:`${1.4*fontScale}rem`, background:'var(--pd-green)' }} />
                    <h3 className="font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', fontStyle:'italic', fontSize:`${1.3*fontScale}rem` }}>{current.book} {current.chapter}</h3>
                  </div>
                </div>
                <div className="py-1">
                  {current.verses.map((v) => {
                    const ref = `${current.abbrev}${current.chapter}_${v.v}`
                    return <VerseItem key={ref} verse={v} verseRef={ref} reference={`${current.book} ${current.chapter}:${v.v}`}
                      highlighted={!!highlights[ref]} annotation={annotations[ref]}
                      onToggleHighlight={onToggleHighlight} onSaveAnnotation={onSaveAnnotation} />
                  })}
                </div>
              </div>
            ) : null}
        </div>

        {/* Barra de navegacao inferior (anterior / proximo) */}
        {!loading && !error && current && (
          <div className="flex-shrink-0 flex items-center gap-3" style={{ padding:'12px 16px max(16px,env(safe-area-inset-bottom))', background:'var(--pd-bg)', borderTop:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
            <button onClick={() => goTo(idx-1)} disabled={idx===0}
              className="flex items-center justify-center rounded-full transition-all active:scale-90"
              style={{ width:48, height:48, background: idx===0?'rgba(var(--pd-green-rgb),0.05)':'rgba(var(--pd-green-rgb),0.1)', border:'none', cursor: idx===0?'default':'pointer', opacity: idx===0?0.4:1, flexShrink:0 }} aria-label="Capítulo anterior">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--pd-green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>

            <div className="flex-1 text-center">
              {isRead
                ? <span className="text-xs font-semibold inline-flex items-center gap-1" style={{ color:'var(--pd-green)', fontFamily:"'Lora',serif" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--pd-green)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                    Capítulo lido
                  </span>
                : <span className="text-xs" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>Leia com calma...</span>}
              <p className="text-xs mt-0.5" style={{ color:'var(--pd-gold)', fontFamily:"'Lora',serif" }}>{idx+1} de {total}</p>
            </div>

            {idx < total-1 ? (
              <button onClick={() => isRead && goTo(idx+1)} disabled={!isRead}
                className="flex items-center justify-center rounded-full transition-all active:scale-90"
                style={{ width:48, height:48, background: isRead?'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))':'rgba(var(--pd-green-rgb),0.15)', border:'none', cursor: isRead?'pointer':'default', flexShrink:0, boxShadow: isRead?'0 4px 14px rgba(var(--pd-green-rgb),0.35)':'none' }} aria-label="Próximo capítulo">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={isRead?'var(--pd-bg)':'var(--pd-text-muted)'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            ) : (
              <button onClick={onClose} disabled={!allRead}
                className="flex items-center justify-center rounded-full transition-all active:scale-90 px-5"
                style={{ height:48, background: allRead?'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))':'rgba(var(--pd-green-rgb),0.15)', border:'none', cursor: allRead?'pointer':'default', flexShrink:0, boxShadow: allRead?'0 4px 14px rgba(var(--pd-green-rgb),0.35)':'none' }} aria-label="Concluir leitura">
                <span className="text-sm font-bold" style={{ color: allRead?'var(--pd-bg)':'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>{allRead?'✓ Pronto':'Leia até o fim'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
