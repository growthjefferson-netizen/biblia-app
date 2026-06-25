// src/pages/TodayPage.jsx
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useReading } from '@/hooks/useReading'
import { useStreak } from '@/hooks/useStreak'
import { useBibleText } from '@/hooks/useBibleText'
import { getDevotionalForDay } from '@/data/devotionals'
import { getPlanDay, TOTAL_DAYS } from '@/data/readingPlan'
import DevotionalCard from '@/components/devotional/DevotionalCard'
import BibleReader from '@/components/bible/BibleReader'
import Confetti from '@/components/ui/Confetti'

function StreakBadge({ streak, emoji, message, animating }) {
  return (
    <div
      className="flex flex-col items-center rounded-2xl px-3.5 py-2.5 transition-transform duration-300"
      style={{
        background: 'rgba(200,169,110,0.12)',
        border: '1px solid rgba(200,169,110,0.25)',
        transform: animating ? 'scale(1.15)' : 'scale(1)',
      }}
    >
      <span style={{ fontSize: 22 }}>{emoji}</span>
      <span className="text-xl font-bold leading-none" style={{ color: '#C8A96E' }}>
        {streak}
      </span>
      <span className="text-xs font-semibold" style={{ color: '#6B7C63', letterSpacing: '0.03em' }}>
        dias
      </span>
    </div>
  )
}

function CompletionButton({ completed, onComplete, loading }) {
  return (
    <div
      className="fixed left-1/2 -translate-x-1/2"
      style={{ bottom: 'calc(96px + env(safe-area-inset-bottom))', width: 'min(440px, calc(100vw - 32px))', zIndex: 50 }}
    >
      <button
        onClick={onComplete}
        disabled={completed || loading}
        className="w-full flex items-center justify-center gap-3 rounded-full font-bold tracking-wide transition-all duration-500 active:scale-95"
        style={{
          padding: '17px 24px',
          fontFamily: "'Lora', serif",
          fontSize: '1rem',
          border: 'none',
          cursor: completed ? 'default' : 'pointer',
          background: completed
            ? 'linear-gradient(135deg, #6B7C63, #8B9E6E)'
            : 'linear-gradient(135deg, #4A5D4E, #6B7C63)',
          color: '#FDFBF7',
          boxShadow: completed
            ? '0 4px 20px rgba(74,93,78,0.2)'
            : '0 8px 32px rgba(74,93,78,0.42)',
          animation: completed ? 'checkPop 0.5s cubic-bezier(0.34,1.56,0.64,1)' : 'pulseGlow 2.5s ease-in-out infinite',
          letterSpacing: '0.02em',
        }}
      >
        <span style={{ fontSize: 20 }}>{completed ? '✅' : '📖'}</span>
        {loading
          ? 'Carregando...'
          : completed
          ? 'Leitura Concluída! +1 dia de ofensiva'
          : 'Concluir Leitura de Hoje'
        }
      </button>
    </div>
  )
}

// Saudação conforme o horário do dia
function getGreeting() {
  const h = new Date().getHours()
  if (h >= 5 && h < 12)  return 'Bom dia'
  if (h >= 12 && h < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function TodayPage() {
  const { profile, user } = useAuth()

  const { streak, streakEmoji, streakMessage, animating, triggerAnimation, readToday } = useStreak()

  // Se já leu hoje, o currentDay já avançou — mostramos o dia que foi concluído
  const currentDay = profile?.currentDay || 1
  const displayDay = readToday ? Math.max(1, currentDay - 1) : currentDay

  const planDay = getPlanDay(displayDay)
  const devotional = getDevotionalForDay(displayDay)

  const { passages, loading: textLoading, error: textError } = useBibleText(displayDay)
  const { highlights, annotations, completed, loading, toggleHighlight, saveAnnotation, completeDay } = useReading(displayDay)

  // Concluído = concluiu nesta sessão OU já tinha lido hoje
  const isCompleted = completed || readToday

  const [showConfetti, setShowConfetti] = useState(false)

  const greeting = getGreeting()
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
  const todayFormatted = today.charAt(0).toUpperCase() + today.slice(1)

  const readCount = Object.values(highlights).filter(Boolean).length
  const annotCount = Object.values(annotations).filter(v => v && v.trim()).length

  async function handleComplete() {
    try {
      const result = await completeDay()
      if (result && !result.alreadyDone) {
        setShowConfetti(true)
        triggerAnimation(result.newStreak || streak + 1)
        setTimeout(() => setShowConfetti(false), 3500)
      }
    } catch {
      alert('Erro ao salvar. Tente novamente.')
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#FDFBF7', maxWidth: 480, margin: '0 auto' }}
    >
      <Confetti active={showConfetti} />

      {/* ── HEADER ───────────────────────────────────────────────── */}
      <header
        className="animate-fade-up"
        style={{
          padding: 'max(48px, env(safe-area-inset-top)) 20px 16px',
          background: 'linear-gradient(180deg, #f5f0e8 0%, #FDFBF7 100%)',
          borderBottom: '1px solid rgba(74,93,78,0.08)',
        }}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs mb-1" style={{ color: '#4A5D4E', opacity: 0.7, letterSpacing: '0.04em' }}>
              {todayFormatted}
            </p>
            <h1 className="text-2xl font-bold leading-tight" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
              {user ? `${greeting}, ${profile?.name?.split(' ')[0] || 'irmão'}. 🕊️` : `${greeting}, Cristão. 🕊️`}
            </h1>
            <p className="text-sm mt-1 italic" style={{ fontFamily: "'Lora', serif", color: '#6B7C63' }}>
              Que a Palavra te governe hoje
            </p>
          </div>
          <StreakBadge streak={streak} emoji={streakEmoji} message={streakMessage} animating={animating} />
        </div>

        {/* Progress bar */}
        <div className="mt-4 rounded-full h-1.5" style={{ background: 'rgba(74,93,78,0.1)' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-1000"
            style={{
              width: isCompleted ? '100%' : `${(displayDay / TOTAL_DAYS) * 100}%`,
              minWidth: '3%',
              background: 'linear-gradient(90deg, #4A5D4E, #8B9E6E)',
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs" style={{ color: '#6B7C63', fontFamily: "'Lora', serif" }}>
            Dia {displayDay} — {planDay?.title || 'Gênesis 1–4'}
          </span>
          <span className="text-xs font-semibold" style={{ color: '#4A5D4E', fontFamily: "'Lora', serif" }}>
            {isCompleted ? '✓ Concluído' : `${displayDay} / ${TOTAL_DAYS}`}
          </span>
        </div>

        {/* Quick stats (grifos e notas do dia) */}
        {(readCount > 0 || annotCount > 0) && (
          <div className="flex gap-3 mt-3">
            {readCount > 0 && (
              <span
                className="text-xs px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(200,169,110,0.15)', color: '#C8A96E', fontFamily: "'Lora', serif" }}
              >
                ✦ {readCount} grifado{readCount > 1 ? 's' : ''}
              </span>
            )}
            {annotCount > 0 && (
              <span
                className="text-xs px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(74,93,78,0.1)', color: '#4A5D4E', fontFamily: "'Lora', serif" }}
              >
                ✏ {annotCount} anotaç{annotCount > 1 ? 'ões' : 'ão'}
              </span>
            )}
          </div>
        )}
      </header>

      {/* ── SCROLLABLE CONTENT ───────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto" style={{ paddingBottom: 'calc(184px + env(safe-area-inset-bottom))' }}>
        <div className="pt-5">
          <DevotionalCard devotional={devotional} />

          {textLoading && (
            <div className="mx-4 mb-4 flex flex-col items-center justify-center gap-2 py-10">
              <span style={{ fontSize: 26 }}>📖</span>
              <p className="text-sm" style={{ fontFamily: "'Lora', serif", color: '#6B7C63' }}>
                Carregando a leitura de hoje...
              </p>
            </div>
          )}

          {textError && !textLoading && (
            <div
              className="mx-4 mb-4 rounded-2xl p-5 text-center"
              style={{ background: 'rgba(160,82,45,0.06)', border: '1px solid rgba(160,82,45,0.2)' }}
            >
              <p className="text-sm mb-1" style={{ fontFamily: "'Lora', serif", color: '#A0522D' }}>
                Não foi possível carregar o texto bíblico.
              </p>
              <p className="text-xs" style={{ fontFamily: "'Lora', serif", color: '#6B7C63' }}>
                Verifique sua conexão com a internet e tente novamente.
              </p>
            </div>
          )}

          {!textLoading && !textError && passages && (
            <BibleReader
              passages={passages}
              highlights={highlights}
              annotations={annotations}
              onToggleHighlight={toggleHighlight}
              onSaveAnnotation={saveAnnotation}
            />
          )}
        </div>
      </main>

      {/* ── COMPLETE BUTTON ──────────────────────────────────────── */}
      <CompletionButton completed={isCompleted} onComplete={handleComplete} loading={loading} />
    </div>
  )
}
