import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { shareVerseImage } from '@/lib/verseImage'

export default function VerseItem({ verse, verseRef, reference, highlighted, annotation, onToggleHighlight, onSaveAnnotation }) {
  const { user, profile } = useAuth()
  const [menu, setMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(annotation || '')
  const [sharing, setSharing] = useState(false)
  const [menuAbove, setMenuAbove] = useState(true)
  const wrap = useRef(null)
  const ta = useRef(null)

  function openMenu() {
    // Se nao houver espaco suficiente acima (verso perto do topo da tela,
    // por baixo de um cabecalho fixo), abre o menu PARA BAIXO em vez de
    // para cima — senao ele fica escondido/inalcancavel.
    if (wrap.current) {
      const rect = wrap.current.getBoundingClientRect()
      setMenuAbove(rect.top > 70)
    }
    setMenu(true)
  }

  async function handleShare() {
    if (sharing) return
    setSharing(true)
    const userName = (user?.displayName || profile?.name || '').split(' ')[0]
    const res = await shareVerseImage({ text: verse.text, reference: reference || '', userName })
    setSharing(false)
    setMenu(false)
    if (!res.ok && res.mode !== 'cancelled') alert(res.reason || 'Não foi possível compartilhar a imagem.')
  }

  useEffect(() => setNote(annotation || ''), [annotation])
  useEffect(() => {
    if (!menu) return
    const h = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [menu])
  useEffect(() => { if (editing && ta.current) ta.current.focus() }, [editing])

  const hasNote = annotation && annotation.trim().length > 0

  return (
    <div ref={wrap} className="relative mb-0.5">
      {menu && (
        // Menu flutuante: sempre um "chip" escuro (como um menu de selecao nativo),
        // nao acompanha o tema claro/escuro do app de proposito.
        <div className="absolute z-50 flex items-center gap-1 px-1 py-1.5 rounded-xl shadow-xl"
          style={{ ...(menuAbove ? { top:'-50px' } : { top:'calc(100% + 6px)' }), left:'50%', transform:'translateX(-50%)', background:'#2D2D2D', whiteSpace:'nowrap' }}>
          <button onClick={() => { onToggleHighlight(verseRef); setMenu(false) }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ fontFamily:"'Lora',serif", background: highlighted?'#C8A96E':'rgba(200,169,110,0.18)', color: highlighted?'#2D2D2D':'#C8A96E', border:'none', cursor:'pointer' }}>
            ✦ {highlighted?'Remover':'Grifar'}
          </button>
          <button onClick={() => { setEditing(true); setMenu(false) }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ fontFamily:"'Lora',serif", background:'rgba(74,93,78,0.18)', color:'#8B9E6E', border:'none', cursor:'pointer' }}>
            ✏ {hasNote?'Editar':'Anotar'}
          </button>
          <button onClick={handleShare} disabled={sharing} aria-label="Compartilhar versículo como imagem"
            className="px-2 py-1.5 text-sm rounded-lg"
            style={{ background:'rgba(255,255,255,0.1)', border:'none', cursor: sharing?'default':'pointer', opacity: sharing?0.5:1 }}>
            {sharing?'⏳':'📤'}
          </button>
          <button onClick={() => setMenu(false)} className="px-2 py-1.5 text-sm" style={{ background:'transparent', color:'#aaa', border:'none', cursor:'pointer' }}>✕</button>
          <div className="absolute" style={{
            ...(menuAbove ? { bottom:-6, clipPath:'polygon(0 0,100% 0,50% 100%)' } : { top:-6, clipPath:'polygon(0 100%,100% 100%,50% 0)' }),
            left:'50%', transform:'translateX(-50%)', width:12, height:12, background:'#2D2D2D' }} />
        </div>
      )}

      <div onClick={() => (menu ? setMenu(false) : openMenu())}
        className="flex gap-3 items-start px-3.5 py-2.5 rounded-lg cursor-pointer select-none transition-all duration-200"
        style={{ background: highlighted?'rgba(var(--pd-gold-rgb),0.2)':'transparent', borderLeft:`3px solid ${highlighted?'var(--pd-gold)':'transparent'}` }}>
        <span className="text-xs font-bold pt-1 flex-shrink-0 w-5 text-right" style={{ color:'var(--pd-green)', fontFamily:"'Lora',serif", opacity:0.75 }}>{verse.v}</span>
        <span style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', fontSize:'1.0625rem', lineHeight:1.8, letterSpacing:'0.01em' }}>{verse.text}</span>
        {hasNote && !editing && <span className="flex-shrink-0 mt-1 text-xs" style={{ opacity:0.6 }}>📝</span>}
      </div>

      {(editing || hasNote) && (
        <div className="mb-2 rounded-lg p-3" style={{ marginLeft:'2.75rem', background:'rgba(var(--pd-green-rgb),0.07)', borderLeft:'2px solid var(--pd-green)' }}>
          {editing ? (
            <>
              <textarea ref={ta} value={note} rows={3}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Escreva sua reflexao..."
                className="w-full bg-transparent border-none outline-none resize-none"
                style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', fontSize:'0.875rem', lineHeight:1.6 }} />
              <div className="flex justify-end gap-2 mt-2 pt-2" style={{ borderTop:'1px solid rgba(var(--pd-green-rgb),0.15)' }}>
                <button onClick={() => setEditing(false)} className="text-xs px-3 py-1 rounded-full" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif", background:'none', border:'none', cursor:'pointer' }}>Cancelar</button>
                <button onClick={() => { onSaveAnnotation(verseRef, note); setEditing(false) }} className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background:'var(--pd-green)', color:'var(--pd-bg)', fontFamily:"'Lora',serif", border:'none', cursor:'pointer' }}>Salvar</button>
              </div>
            </>
          ) : (
            <div onClick={() => setEditing(true)} className="cursor-pointer">
              <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green)', fontStyle:'italic' }}>{annotation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
