import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { READING_PLAN, TOTAL_DAYS, getPlanDay } from '@/data/readingPlan'
import { getCompletedDays } from '@/lib/firestore'

// Etapas da jornada cronologica — divide os 365 dias em blocos tematicos,
// muito mais limpo e motivador que uma grade de 365 bolinhas.
const STAGES = [
  { name: 'O Princípio',         from: 1,   to: 50,  icon: '🌍', desc: 'Criação, patriarcas e o Êxodo' },
  { name: 'A Lei e o Deserto',   from: 51,  to: 90,  icon: '📜', desc: 'A Lei, o Tabernáculo e a peregrinação' },
  { name: 'A Terra Prometida',   from: 91,  to: 130, icon: '🏞️', desc: 'Josué, juízes e os primeiros reis' },
  { name: 'Reis e Salmos',       from: 131, to: 175, icon: '👑', desc: 'Davi, Salomão e a poesia sagrada' },
  { name: 'Os Profetas',         from: 176, to: 235, icon: '🔥', desc: 'O chamado ao arrependimento' },
  { name: 'O Messias',           from: 236, to: 300, icon: '✝️', desc: 'A vida, morte e ressurreição de Cristo' },
  { name: 'A Igreja Nascente',   from: 301, to: 365, icon: '🕊️', desc: 'Atos, cartas e a esperança final' },
]

// Conteudo reutilizavel — usado tanto na pagina standalone (/plano) quanto
// no popup de "Acesso rápido" do Perfil.
export function PlanContent() {
  const { profile, user } = useAuth()
  const currentDay = profile?.currentDay || 1
  const [done, setDone] = useState({})
  const [openStage, setOpenStage] = useState(null)

  useEffect(() => {
    if (user) getCompletedDays(user.uid).then(setDone).catch(() => {})
  }, [user])

  const totalDone = Object.keys(done).length || (currentDay - 1)
  const pct = Math.round((totalDone / TOTAL_DAYS) * 100)
  const todayPlan = getPlanDay(currentDay)

  function stageProgress(s) {
    let d = 0
    for (let i = s.from; i <= s.to; i++) if (done[i] || i < currentDay) d++
    const total = s.to - s.from + 1
    return { d, total, pct: Math.round((d/total)*100) }
  }

  return (
    <div className="px-4 pt-5">
      {/* Anel de progresso geral */}
      <div className="flex items-center gap-4 mb-5">
        <div className="relative flex-shrink-0" style={{ width:64, height:64 }}>
          <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform:'rotate(-90deg)' }}>
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(var(--pd-green-rgb),0.12)" strokeWidth="6" />
            <circle cx="32" cy="32" r="28" fill="none" stroke="var(--pd-green)" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${2*Math.PI*28}`} strokeDashoffset={`${2*Math.PI*28*(1-pct/100)}`} style={{ transition:'stroke-dashoffset 0.8s' }} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold" style={{ color:'var(--pd-green)' }}>{pct}%</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{totalDone} de {TOTAL_DAYS} dias</p>
          <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>{TOTAL_DAYS - totalDone} dias restantes na jornada</p>
        </div>
      </div>

      {/* Destaque: continuar de onde parou */}
      <div className="rounded-3xl p-5 mb-5" style={{ background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', boxShadow:'0 8px 28px rgba(var(--pd-green-rgb),0.25)' }}>
        <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color:'rgba(var(--pd-bg-rgb),0.7)' }}>Você está no</p>
        <p className="text-xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-bg)' }}>Dia {currentDay}</p>
        <p className="text-sm mt-0.5" style={{ fontFamily:"'Lora',serif", color:'rgba(var(--pd-bg-rgb),0.9)' }}>{todayPlan.title}</p>
      </div>

      {/* Etapas da jornada */}
      <p className="text-xs font-bold tracking-widest uppercase mb-3 px-1" style={{ color:'var(--pd-green)' }}>Etapas da jornada</p>
      <div className="space-y-3">
        {STAGES.map((s, i) => {
          const p = stageProgress(s)
          const isCurrent = currentDay >= s.from && currentDay <= s.to
          const isComplete = p.pct === 100
          const isOpen = openStage === i
          return (
            <div key={i} className="rounded-2xl overflow-hidden transition-all" style={{ background:'var(--pd-surface)', border: isCurrent?'1px solid rgba(var(--pd-gold-rgb),0.5)':'1px solid rgba(var(--pd-green-rgb),0.1)', boxShadow: isCurrent?'0 4px 16px rgba(var(--pd-gold-rgb),0.15)':'0 1px 8px rgba(var(--pd-text-rgb),0.03)' }}>
              <button onClick={() => setOpenStage(isOpen?null:i)} className="w-full text-left p-4 flex items-center gap-3" style={{ background:'none', border:'none', cursor:'pointer' }}>
                <div className="flex items-center justify-center rounded-xl flex-shrink-0" style={{ width:44, height:44, fontSize:22, background: isComplete?'rgba(var(--pd-green-rgb),0.12)':'rgba(var(--pd-gold-rgb),0.12)' }}>{isComplete?'✓':s.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold truncate" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{s.name}</p>
                    {isCurrent && <span className="text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0" style={{ background:'rgba(var(--pd-gold-rgb),0.2)', color:'var(--pd-brown)' }}>atual</span>}
                  </div>
                  <p className="text-xs truncate mt-0.5" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>{s.desc}</p>
                  <div className="mt-2 rounded-full h-1.5" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }}>
                    <div className="h-1.5 rounded-full transition-all duration-700" style={{ width:`${Math.max(p.pct,2)}%`, background: isComplete?'var(--pd-green)':'linear-gradient(90deg,var(--pd-green),var(--pd-gold))' }} />
                  </div>
                </div>
                <span className="text-xs font-bold flex-shrink-0" style={{ color:'var(--pd-green)' }}>{p.d}/{p.total}</span>
              </button>

              {/* Detalhe expandido: dias da etapa */}
              {isOpen && (
                <div className="px-4 pb-4 pt-1">
                  <div className="rounded-xl p-3 max-h-48 overflow-y-auto" style={{ background:'rgba(var(--pd-green-rgb),0.04)' }}>
                    {READING_PLAN.slice(s.from-1, s.to).map((pd) => {
                      const isDone = done[pd.day] || pd.day < currentDay
                      const isToday = pd.day === currentDay
                      return (
                        <div key={pd.day} className="flex items-center gap-3 py-1.5">
                          <div className="flex items-center justify-center rounded-full flex-shrink-0" style={{ width:24, height:24, fontSize:10, fontWeight:700, fontFamily:"'Lora',serif", background: isDone?'var(--pd-green)':isToday?'var(--pd-gold)':'rgba(var(--pd-green-rgb),0.12)', color:(isDone||isToday)?'var(--pd-bg)':'var(--pd-text-muted)' }}>{isDone?'✓':pd.day}</div>
                          <span className="text-sm truncate" style={{ fontFamily:"'Lora',serif", color: isToday?'var(--pd-text)':'var(--pd-green-soft)', fontWeight: isToday?700:400 }}>{pd.title}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function PlanPage() {
  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 16px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <h1 className="text-2xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Meu Plano</h1>
        <p className="text-sm mt-1 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>Bíblia Cronológica em {TOTAL_DAYS} dias</p>
      </div>
      <div className="pb-32"><PlanContent /></div>
    </div>
  )
}
