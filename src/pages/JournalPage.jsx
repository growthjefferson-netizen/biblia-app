import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { getJournalEntries, toggleHighlight } from '@/lib/firestore'
import { resolveVerse } from '@/lib/bibleApi'
import { getPlanDay } from '@/data/readingPlan'
import { formatShortDatePtBR } from '@/lib/date'

// Conteudo reutilizavel — usado tanto na pagina standalone (/diario) quanto
// no popup de "Acesso rápido" do Perfil.
export function JournalContent() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [loading, setLoading] = useState(true)
  const [groups, setGroups] = useState([])

  useEffect(() => {
    if (!user) return
    let active = true
    setLoading(true)
    getJournalEntries(user.uid).then(async (entries) => {
      // Resolve o texto de cada verso (busca no livro local, cacheado em memoria)
      const resolved = await Promise.all(entries.map(async (e) => {
        const verse = await resolveVerse(e.verseRef)
        return verse ? { ...e, ...verse } : null
      }))
      const valid = resolved.filter(Boolean)

      // Agrupa por dia, mantendo a ordem (mais recente primeiro)
      const byDay = []
      for (const e of valid) {
        let g = byDay.find((g) => g.day === e.day)
        if (!g) {
          const dayTitle = e.day > 0 ? getPlanDay(e.day).title : 'Leitura livre'
          g = { day: e.day, dayTitle, date: e.date, items: [] }
          byDay.push(g)
        }
        g.items.push(e)
      }
      if (active) { setGroups(byDay); setLoading(false) }
    }).catch(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])

  const totalItems = groups.reduce((n, g) => n + g.items.length, 0)

  // Remove o grifo de um verso direto pelo Diario. Se o verso nao tinha
  // anotacao, a entrada some da lista; se tinha, ela fica (sem o ✦).
  function handleRemoveHighlight(day, verseRef) {
    setGroups((prev) => prev
      .map((g) => g.day !== day ? g : {
        ...g,
        items: g.items
          .map((it) => it.verseRef === verseRef ? { ...it, highlighted: false } : it)
          .filter((it) => it.highlighted || it.note),
      })
      .filter((g) => g.items.length > 0))
    if (user) toggleHighlight(user.uid, day, verseRef, false).catch(() => {})
  }

  return (
    <div className="px-4 pt-5">
      {!loading && (
        <p className="text-sm mb-4 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>
          {totalItems > 0 ? `${totalItems} ${totalItems===1?'reflexão guardada':'reflexões guardadas'}` : 'Seus grifos e anotações, num só lugar'}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl p-5 animate-pulse" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', height:100 }} />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-3xl p-8 text-center mt-2" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
          <div className="text-4xl mb-3">📔</div>
          <h2 className="text-base font-bold mb-2" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Seu diário está vazio</h2>
          <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text-dim)' }}>
            Grife um versículo ou escreva uma anotação durante a leitura — tudo o que você guardar aparece aqui, dia após dia.
          </p>
          <button onClick={() => nav('/')} className="mt-5 px-5 py-2.5 rounded-full text-sm font-bold" style={{ background:'var(--pd-green)', color:'var(--pd-bg)', border:'none', cursor:'pointer' }}>Ir para a leitura de hoje</button>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <div key={g.day}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--pd-green)' }}>{g.day > 0 ? `Dia ${g.day} · ${g.dayTitle}` : `📖 ${g.dayTitle}`}</span>
                {g.date && <span className="text-xs" style={{ color:'var(--pd-text-muted)' }}>· {formatShortDatePtBR(g.date)}</span>}
              </div>
              <div className="space-y-2">
                {g.items.map((it) => (
                  <div key={it.verseRef} className="rounded-2xl p-4" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-gold-rgb),0.25)' }}>
                    <div className="flex items-start gap-2">
                      {it.highlighted && <span className="text-sm flex-shrink-0 mt-0.5" style={{ color:'var(--pd-gold)' }}>✦</span>}
                      <p className="flex-1 text-sm italic leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{it.text}</p>
                      {it.highlighted && (
                        <button onClick={() => handleRemoveHighlight(g.day, it.verseRef)} aria-label="Remover grifo"
                          className="flex-shrink-0 text-xs px-2 py-1 rounded-full transition-all active:scale-90"
                          style={{ background:'rgba(var(--pd-brown-rgb),0.1)', color:'var(--pd-brown)', border:'none', cursor:'pointer' }}>
                          ✕
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-semibold mt-2 ml-5" style={{ color:'var(--pd-gold)', fontFamily:"'Lora',serif" }}>{it.reference}</p>
                    {it.note && (
                      <div className="mt-3 ml-5 p-3 rounded-xl" style={{ background:'rgba(var(--pd-green-rgb),0.06)', borderLeft:'2px solid var(--pd-green)' }}>
                        <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green)' }}>{it.note}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function JournalPage() {
  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 20px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Meu Diário</h1>
      </div>
      <div className="pb-32"><JournalContent /></div>
    </div>
  )
}
