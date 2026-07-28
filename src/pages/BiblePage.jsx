import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { BOOKS, fetchChapter, getAdjacentChapter } from '@/lib/bibleApi'
import { getChapterInteractions, toggleHighlight, saveAnnotation } from '@/lib/firestore'
import VerseItem from '@/components/bible/VerseItem'
import { pushBackHandler } from '@/lib/backHandlerStack'

// Leitura livre da Biblia Completa (fora do plano de 365 dias).
// 4 telas: testamento -> livro -> capitulo -> ler.
// Grifos/anotacoes feitos aqui usam day=0 (leitura livre) e aparecem
// no Diario Espiritual normalmente, junto com os do plano.

const FONT_KEY = 'pd-font-scale' // mesma chave da leitura do plano, fonte fica consistente

const TESTAMENTS = [
  { key:'AT', name:'Antigo Testamento', desc:'Gênesis a Malaquias', icon:'📜' },
  { key:'NT', name:'Novo Testamento', desc:'Mateus a Apocalipse', icon:'✝️' },
]

function BookGrid({ books, onPick }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {books.map((b) => (
        <button key={b.abbrev} onClick={() => onPick(b.abbrev)}
          className="text-left p-3 rounded-xl transition-all active:scale-98"
          style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', cursor:'pointer' }}>
          <p className="text-sm font-semibold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{b.name}</p>
          <p className="text-xs mt-0.5" style={{ color:'var(--pd-text-muted)' }}>{b.chapters} cap.</p>
        </button>
      ))}
    </div>
  )
}

export default function BiblePage() {
  const { user } = useAuth()
  const [view, setView] = useState('testaments') // 'testaments' | 'books' | 'chapters' | 'reading'
  const [activeTestament, setActiveTestament] = useState(null) // 'AT' | 'NT'
  const [activeBook, setActiveBook] = useState(null)
  const [activeChapter, setActiveChapter] = useState(null)
  const [chapterData, setChapterData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [highlights, setHighlights] = useState({})
  const [annotations, setAnnotations] = useState({})
  const [fontScale] = useState(() => Number(localStorage.getItem(FONT_KEY)) || 1)

  const bookInfo = activeBook ? BOOKS.find((b) => b.abbrev === activeBook) : null
  const testamentInfo = activeTestament ? TESTAMENTS.find((t) => t.key === activeTestament) : null

  // Busca o texto do capitulo aberto
  useEffect(() => {
    if (view !== 'reading' || !activeBook || !activeChapter) return
    let active = true
    setLoading(true); setError(null)
    fetchChapter(activeBook, activeChapter)
      .then((data) => { if (active) { setChapterData(data); setLoading(false) } })
      .catch(() => { if (active) { setError('Não foi possível carregar este capítulo.'); setLoading(false) } })
    return () => { active = false }
  }, [view, activeBook, activeChapter])

  // Busca grifos/anotacoes ja feitos neste capitulo
  useEffect(() => {
    if (view !== 'reading' || !user || !activeBook || !activeChapter) return
    let active = true
    getChapterInteractions(user.uid, activeBook, activeChapter)
      .then(({ highlights: h, annotations: a }) => { if (active) { setHighlights(h); setAnnotations(a) } })
      .catch(() => {})
    return () => { active = false }
  }, [view, user, activeBook, activeChapter])

  // Ao abrir um capitulo ou trocar (Anterior/Proximo), volta pro topo —
  // senao a pagina fica na posicao de scroll do capitulo anterior.
  useEffect(() => {
    if (view === 'reading') window.scrollTo({ top: 0, behavior: 'auto' })
  }, [view, activeBook, activeChapter])

  // Botao voltar do Android sobe um nivel na navegacao (leitura -> capitulos
  // -> livros -> testamentos) em vez de sair do app ou voltar de tela.
  // Em 'testaments' (nivel inicial) nao registra nada — o back cai pro
  // comportamento padrao (navegar pra Hoje / sair do app).
  useEffect(() => {
    if (view === 'testaments') return
    const handler = () => {
      if (view === 'reading') setView('chapters')
      else if (view === 'chapters') setView('books')
      else if (view === 'books') setView('testaments')
    }
    return pushBackHandler(handler)
  }, [view])

  function openTestament(key) {
    setActiveTestament(key)
    setView('books')
  }

  function openBook(abbrev) {
    setActiveBook(abbrev)
    setView('chapters')
  }

  function openChapter(chapter) {
    setActiveChapter(chapter)
    setView('reading')
  }

  function goAdjacent(dir) {
    const adj = getAdjacentChapter(activeBook, activeChapter, dir)
    if (!adj) return
    setActiveBook(adj.abbrev)
    setActiveChapter(adj.chapter)
  }

  function handleToggleHighlight(ref) {
    const on = !highlights[ref]
    setHighlights((p) => ({ ...p, [ref]: on }))
    if (user) toggleHighlight(user.uid, 0, ref, on).catch(() => {
      setHighlights((p) => ({ ...p, [ref]: !on }))
    })
  }

  function handleSaveAnnotation(ref, text) {
    setAnnotations((p) => ({ ...p, [ref]: text }))
    if (user) saveAnnotation(user.uid, 0, ref, text).catch(() => {})
  }

  const canPrev = activeBook && activeChapter && !!getAdjacentChapter(activeBook, activeChapter, -1)
  const canNext = activeBook && activeChapter && !!getAdjacentChapter(activeBook, activeChapter, 1)

  function BackButton({ onClick, label }) {
    return (
      <button onClick={onClick} aria-label={label}
        className="flex items-center justify-center rounded-full flex-shrink-0" style={{ width:36, height:36, background:'rgba(var(--pd-green-rgb),0.08)', border:'none', cursor:'pointer' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--pd-green)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
    )
  }

  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      {/* ───── Cabecalho (muda conforme a tela) ───── */}
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 18px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        {view === 'testaments' && (
          <>
            <h1 className="text-2xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Bíblia Completa</h1>
            <p className="text-sm mt-1 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>Escolha um testamento para ler livremente</p>
          </>
        )}
        {view === 'books' && testamentInfo && (
          <div className="flex items-center gap-3">
            <BackButton onClick={() => setView('testaments')} label="Voltar aos testamentos" />
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{testamentInfo.name}</h1>
              <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)' }}>{testamentInfo.desc}</p>
            </div>
          </div>
        )}
        {view === 'chapters' && bookInfo && (
          <div className="flex items-center gap-3">
            <BackButton onClick={() => setView('books')} label="Voltar aos livros" />
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{bookInfo.name}</h1>
              <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)' }}>{bookInfo.chapters} capítulos</p>
            </div>
          </div>
        )}
        {view === 'reading' && bookInfo && (
          <div className="flex items-center gap-3">
            <BackButton onClick={() => setView('chapters')} label="Voltar aos capítulos" />
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{bookInfo.name} {activeChapter}</h1>
            </div>
          </div>
        )}
      </div>

      {/* ───── Conteudo ───── */}
      <div className="px-4 pt-5 pb-32">
        {view === 'testaments' && (
          <div className="space-y-3">
            {TESTAMENTS.map((t) => (
              <button key={t.key} onClick={() => openTestament(t.key)}
                className="w-full text-left p-5 rounded-3xl flex items-center gap-4 transition-all active:scale-98"
                style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', cursor:'pointer' }}>
                <div className="flex items-center justify-center rounded-2xl flex-shrink-0" style={{ width:52, height:52, fontSize:26, background:'rgba(var(--pd-green-rgb),0.1)' }}>{t.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{t.name}</p>
                  <p className="text-xs mt-0.5" style={{ color:'var(--pd-text-muted)' }}>{t.desc}</p>
                </div>
                <span style={{ color:'var(--pd-gold)' }}>›</span>
              </button>
            ))}
          </div>
        )}

        {view === 'books' && testamentInfo && (
          <BookGrid books={BOOKS.filter((b) => b.testament === activeTestament)} onPick={openBook} />
        )}

        {view === 'chapters' && bookInfo && (
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: bookInfo.chapters }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => openChapter(n)}
                className="aspect-square flex items-center justify-center rounded-xl font-bold transition-all active:scale-95"
                style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', color:'var(--pd-text)', fontFamily:"'Lora',serif", cursor:'pointer' }}>
                {n}
              </button>
            ))}
          </div>
        )}

        {view === 'reading' && (
          loading ? (
            <div className="rounded-3xl p-5" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex gap-3 mb-4 animate-pulse">
                  <div className="w-4 h-4 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
                  <div className="flex-1 h-3 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl p-6 text-center" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-brown-rgb),0.2)' }}>
              <p className="text-sm" style={{ fontFamily:"'Lora',serif", color:'var(--pd-brown)' }}>{error}</p>
            </div>
          ) : chapterData ? (
            <>
              <div className="rounded-3xl overflow-hidden p-1" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
                <div className="py-2 px-1" style={{ fontSize:`${fontScale}rem` }}>
                  {chapterData.verses.map((v) => {
                    const ref = `${activeBook}${activeChapter}_${v.v}`
                    return <VerseItem key={ref} verse={v} verseRef={ref} reference={`${chapterData.book} ${activeChapter}:${v.v}`}
                      highlighted={!!highlights[ref]} annotation={annotations[ref]}
                      onToggleHighlight={handleToggleHighlight} onSaveAnnotation={handleSaveAnnotation} />
                  })}
                </div>
              </div>

              {/* Navegacao entre capitulos (atravessa livros nas bordas) */}
              <div className="flex items-center gap-3 mt-4">
                <button onClick={() => goAdjacent(-1)} disabled={!canPrev}
                  className="flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                  style={{ background:'rgba(var(--pd-green-rgb),0.1)', color: canPrev?'var(--pd-green)':'var(--pd-text-muted)', border:'none', cursor: canPrev?'pointer':'default', opacity: canPrev?1:0.5 }}>
                  ‹ Anterior
                </button>
                <button onClick={() => goAdjacent(1)} disabled={!canNext}
                  className="flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                  style={{ background: canNext?'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))':'rgba(var(--pd-green-rgb),0.1)', color: canNext?'var(--pd-bg)':'var(--pd-text-muted)', border:'none', cursor: canNext?'pointer':'default', opacity: canNext?1:0.5 }}>
                  Próximo ›
                </button>
              </div>
            </>
          ) : null
        )}
      </div>
    </div>
  )
}
