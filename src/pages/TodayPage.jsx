import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useReading } from '@/hooks/useReading'
import { useStreak } from '@/hooks/useStreak'
import { getDevotionalForDay } from '@/data/devotionals'
import { getPlanDay, TOTAL_DAYS } from '@/data/readingPlan'
import { localDateISO } from '@/lib/date'
import DevotionalCard from '@/components/devotional/DevotionalCard'
import BibleReaderModal from '@/components/bible/BibleReaderModal'
import Confetti from '@/components/ui/Confetti'
import InstallBanner from '@/components/ui/InstallBanner'
import MilestoneModal, { getMilestone } from '@/components/ui/MilestoneModal'

const FONT_KEY = 'pd-font-scale'

export default function TodayPage() {
  const { profile, user } = useAuth()

  // "Um dia por dia real": se a pessoa JA concluiu uma leitura hoje (data real),
  // mostramos esse dia concluido (bloqueado) ate amanha. Senao, mostramos o dia atual.
  const todayISO = localDateISO()
  const readToday = profile?.lastReadDate === todayISO
  const activeDay = readToday
    ? (profile?.lastCompletedDay || profile?.currentDay || 1)
    : (profile?.currentDay || 1)

  const planDay = getPlanDay(activeDay)
  const devotional = getDevotionalForDay(activeDay)
  const { streak, emoji, animating, trigger } = useStreak()
  const [confetti, setConfetti] = useState(false)
  const [readerOpen, setReaderOpen] = useState(false)
  const [milestone, setMilestone] = useState(null)
  const [fontScale, setFontScale] = useState(() => Number(localStorage.getItem(FONT_KEY)) || 1)

  const r = useReading(activeDay)

  useEffect(() => { localStorage.setItem(FONT_KEY, String(fontScale)) }, [fontScale])

  const today = new Date().toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long' })
  const todayFmt = today.charAt(0).toUpperCase() + today.slice(1)
  const firstName = (profile?.name || 'irmao').split(' ')[0]

  // Concluido hoje = leu hoje (no calendario real). Trava a leitura ate amanha.
  const doneToday = readToday || r.completed

  // Resumo das referencias do dia
  const refsLabel = planDay.passages
    .map((p) => `${p.chapters.length} cap.`)
    .join(' · ')

  async function handleComplete() {
    try {
      const res = await r.completeDay()
      if (res && !res.alreadyDone) {
        const newStreak = res.newStreak || streak + 1
        setConfetti(true); trigger(newStreak)
        setTimeout(() => setConfetti(false), 3500)
        // Celebra marcos especiais (3, 7, 14, 30, 50, 100, 200, 365 dias)
        const m = getMilestone(newStreak)
        if (m) setTimeout(() => setMilestone({ ...m, streak: newStreak }), 1200)
      }
    } catch { alert('Erro ao salvar. Tente novamente.') }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      <Confetti active={confetti} />

      <header className="animate-fade-up" style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 16px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs mb-1" style={{ color:'var(--pd-green)', opacity:0.7 }}>{todayFmt}</p>
            <h1 className="text-2xl font-bold leading-tight" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>
              {user ? `Bom dia, ${firstName}. 🕊️` : 'Bom dia! 🕊️'}
            </h1>
            <p className="text-sm mt-1 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>Que a Palavra te governe hoje</p>
          </div>
          <div className="flex flex-col items-center rounded-2xl px-3.5 py-2.5 transition-transform duration-300" style={{ background:'rgba(var(--pd-gold-rgb),0.12)', border:'1px solid rgba(var(--pd-gold-rgb),0.25)', transform: animating?'scale(1.15)':'scale(1)' }}>
            <span style={{ fontSize:22 }}>{emoji}</span>
            <span className="text-xl font-bold leading-none" style={{ color:'var(--pd-gold)' }}>{streak}</span>
            <span className="text-xs font-semibold" style={{ color:'var(--pd-green-soft)' }}>dias</span>
          </div>
        </div>
        <div className="mt-4 rounded-full h-1.5" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }}>
          <div className="h-1.5 rounded-full transition-all duration-1000" style={{ width: doneToday?'100%':`${(activeDay/TOTAL_DAYS)*100}%`, minWidth:'3%', background:'linear-gradient(90deg,var(--pd-green),var(--pd-green-light))' }} />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>Dia {activeDay} — {planDay.title}</span>
          <span className="text-xs font-semibold" style={{ color:'var(--pd-green)', fontFamily:"'Lora',serif" }}>{doneToday?'✓ Concluido':`${activeDay-1} / ${TOTAL_DAYS}`}</span>
        </div>
      </header>

      <main className="flex-1" style={{ paddingBottom:150 }}>
        <InstallBanner />
        <div className="pt-5 space-y-5">
          <DevotionalCard devotional={devotional} />

          {/* Card que abre a leitura — muda de cor quando ja concluido hoje */}
          <div className="mx-4">
            <button onClick={() => setReaderOpen(true)}
              className="w-full text-left rounded-3xl overflow-hidden active:scale-99 transition-all duration-300"
              style={{ background: doneToday?'linear-gradient(135deg,var(--pd-mint),var(--pd-mint-2))':'var(--pd-surface)',
                border: doneToday?'1px solid rgba(var(--pd-green-rgb),0.3)':'1px solid rgba(var(--pd-green-rgb),0.12)',
                boxShadow:'0 2px 20px rgba(var(--pd-text-rgb),0.05)', cursor:'pointer' }}>
              <div className="flex items-center gap-4 p-5">
                <div className="flex items-center justify-center rounded-2xl flex-shrink-0 transition-all" style={{ width:52, height:52, background: doneToday?'linear-gradient(135deg,var(--pd-green),var(--pd-green-light))':'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))' }}>
                  {doneToday
                    ? <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--pd-bg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                    : <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--pd-bg)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--pd-green)' }}>{doneToday?'Leitura concluida':'Leitura do dia'}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(var(--pd-green-rgb),0.1)', color:'var(--pd-green)' }}>ACF</span>
                  </div>
                  <p className="font-bold leading-tight" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', fontSize:'1.05rem' }}>{planDay.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: doneToday?'var(--pd-green)':'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>{doneToday?'Toque para reler · volte amanhã para o próximo dia':`Toque para abrir · ${refsLabel}`}</p>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--pd-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </button>
          </div>

          {/* Botao concluir — usa doneToday (persiste ao trocar de aba) */}
          <div className="mx-4 pt-1">
            <button onClick={handleComplete} disabled={doneToday || !r.canComplete}
              className="w-full flex items-center justify-center gap-3 rounded-full font-bold tracking-wide transition-all duration-500 active:scale-95"
              style={{ padding:'17px 24px', fontFamily:"'Lora',serif", fontSize:'1rem', border:'none',
                cursor: (doneToday || !r.canComplete)?'default':'pointer',
                background: doneToday?'linear-gradient(135deg,var(--pd-green-soft),var(--pd-green-light))': r.canComplete?'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))':'rgba(var(--pd-green-rgb),0.15)',
                color: (doneToday || r.canComplete)?'var(--pd-bg)':'var(--pd-text-muted)', boxShadow: (doneToday||r.canComplete)?'0 8px 32px rgba(var(--pd-green-rgb),0.42)':'none',
                animation: r.completed?'checkPop 0.5s':'none' }}>
              <span style={{ fontSize:20 }}>{doneToday?'✅':r.canComplete?'📖':'🔒'}</span>
              {doneToday?'Leitura concluida hoje 🙏': r.canComplete?'Concluir Leitura de Hoje':'Abra e leia a passagem primeiro'}
            </button>
            {doneToday ? (
              <p className="text-center text-xs mt-2" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>
                Volte amanhã para a leitura do próximo dia
              </p>
            ) : !r.canComplete && r.totalChapters > 0 && (
              <p className="text-center text-xs mt-2" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>
                {r.readCount} de {r.totalChapters} capítulos lidos
              </p>
            )}
          </div>
        </div>
      </main>

      <BibleReaderModal
        open={readerOpen} onClose={() => setReaderOpen(false)}
        dayNumber={activeDay} dayTitle={planDay.title}
        chapters={r.chapters} loading={r.loadingText} error={r.error} fontScale={fontScale}
        highlights={r.highlights} annotations={r.annotations}
        onToggleHighlight={r.toggleHighlight} onSaveAnnotation={r.saveAnnotation}
        readChapters={r.readChapters} onChapterRead={r.markChapterRead}
        onFontDown={() => setFontScale((f) => Math.max(0.85, f-0.1))}
        onFontUp={() => setFontScale((f) => Math.min(1.5, f+0.1))}
      />

      <MilestoneModal milestone={milestone} streak={milestone?.streak} onClose={() => setMilestone(null)} />
    </div>
  )
}
