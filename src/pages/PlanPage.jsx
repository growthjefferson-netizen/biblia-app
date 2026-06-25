// src/pages/PlanPage.jsx
import { useAuth } from '@/contexts/AuthContext'
import { TOTAL_DAYS, getPlanDay } from '@/data/readingPlan'

function getDayStatus(day, currentDay) {
  if (day < currentDay) return 'done'
  if (day === currentDay) return 'today'
  return 'future'
}

export default function PlanPage() {
  const { profile } = useAuth()
  const currentDay = profile?.currentDay || 1
  const totalDone = currentDay - 1
  const pct = Math.round((totalDone / TOTAL_DAYS) * 100)

  // Lista de dias (1..TOTAL_DAYS) agrupada em semanas de 7
  const allDays = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1)
  const weeks = []
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7))
  }

  return (
    <div className="min-h-screen" style={{ background: '#FDFBF7', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          padding: 'max(48px, env(safe-area-inset-top)) 20px 20px',
          background: 'linear-gradient(180deg, #f5f0e8 0%, #FDFBF7 100%)',
          borderBottom: '1px solid rgba(74,93,78,0.08)',
        }}
      >
        <h1 className="text-2xl font-bold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
          Meu Plano
        </h1>
        <p className="text-sm mt-1 italic" style={{ fontFamily: "'Lora', serif", color: '#6B7C63' }}>
          Bíblia completa — {TOTAL_DAYS} dias · 4 capítulos/dia
        </p>

        {/* Progress overview */}
        <div
          className="mt-4 rounded-2xl p-4"
          style={{ background: 'rgba(74,93,78,0.06)', border: '1px solid rgba(74,93,78,0.1)' }}
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
              Progresso geral
            </span>
            <span className="text-sm font-bold" style={{ color: '#4A5D4E', fontFamily: "'Lora', serif" }}>
              {pct}%
            </span>
          </div>
          <div className="rounded-full h-2" style={{ background: 'rgba(74,93,78,0.1)' }}>
            <div
              className="h-2 rounded-full transition-all duration-700"
              style={{ width: `${Math.max(pct, 1)}%`, background: 'linear-gradient(90deg, #4A5D4E, #8B9E6E)' }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: '#6B7C63', fontFamily: "'Lora', serif" }}>
            <span>{totalDone} dias concluídos</span>
            <span>{TOTAL_DAYS - totalDone} restantes</span>
          </div>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="px-4 pt-4 pb-32">
        {/* Week header */}
        <div className="grid grid-cols-7 gap-1 mb-2 px-1">
          {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => (
            <div key={d} className="text-center text-xs" style={{ color: '#9E9E9E', fontFamily: "'Lora', serif" }}>
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="space-y-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1">
              {week.map(day => {
                const status = getDayStatus(day, currentDay)
                return (
                  <div
                    key={day}
                    className="flex flex-col items-center py-1 rounded-lg cursor-pointer transition-all active:scale-95"
                    style={{
                      background: status === 'today' ? 'rgba(200,169,110,0.12)' : 'transparent',
                    }}
                    title={`Dia ${day} — ${getPlanDay(day).title}`}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        fontFamily: "'Lora', serif",
                        fontSize: 10,
                        background:
                          status === 'done'  ? '#4A5D4E' :
                          status === 'today' ? '#C8A96E' :
                          'rgba(74,93,78,0.1)',
                        color:
                          status === 'future' ? 'rgba(74,93,78,0.4)' : '#FDFBF7',
                        boxShadow: status === 'today' ? '0 0 0 2px rgba(200,169,110,0.35)' : 'none',
                      }}
                    >
                      {status === 'done' ? '✓' : day}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-5 mt-6">
          {[
            { color: '#4A5D4E', label: 'Concluído' },
            { color: '#C8A96E', label: 'Hoje' },
            { color: 'rgba(74,93,78,0.1)', label: 'Futuro', textColor: '#9E9E9E' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ background: item.color }} />
              <span className="text-xs" style={{ color: item.textColor || '#6B7C63', fontFamily: "'Lora', serif" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
