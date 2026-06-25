// src/pages/ProfilePage.jsx
import { useAuth } from '@/contexts/AuthContext'
import { useStreak } from '@/hooks/useStreak'

function StatCard({ value, label, emoji }) {
  return (
    <div
      className="flex-1 rounded-2xl p-4 text-center"
      style={{ background: 'rgba(74,93,78,0.06)', border: '1px solid rgba(74,93,78,0.1)' }}
    >
      <div className="text-xl mb-0.5">{emoji}</div>
      <div className="text-2xl font-bold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
        {value}
      </div>
      <div className="text-xs mt-0.5" style={{ color: '#6B7C63', fontFamily: "'Lora', serif" }}>
        {label}
      </div>
    </div>
  )
}

function LoginScreen({ onLogin }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6" style={{ paddingBottom: 80 }}>
      <div className="text-5xl mb-4">🕊️</div>
      <h1 className="text-2xl font-bold text-center mb-2" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
        Palavra Diária
      </h1>
      <p className="text-sm text-center mb-8 leading-relaxed" style={{ fontFamily: "'Lora', serif", color: '#6B7C63', maxWidth: 260 }}>
        Bíblia Cronológica com devocionais da tradição reformada
      </p>

      <button
        onClick={onLogin}
        className="flex items-center gap-3 px-6 py-3.5 rounded-full font-semibold transition-all active:scale-95"
        style={{
          background: '#FFFFFF',
          border: '1px solid rgba(74,93,78,0.2)',
          color: '#2D2D2D',
          fontFamily: "'Lora', serif",
          boxShadow: '0 4px 16px rgba(45,45,45,0.1)',
          width: '100%',
          maxWidth: 280,
          justifyContent: 'center',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Entrar com Google
      </button>

      <p className="text-xs text-center mt-6 px-4 leading-relaxed" style={{ color: '#9E9E9E', fontFamily: "'Lora', serif" }}>
        Seus grifos, anotações e progresso<br />são salvos com segurança na nuvem
      </p>
    </div>
  )
}

export default function ProfilePage() {
  const { user, profile, loginWithGoogle, logout, isPremium } = useAuth()
  const { streak, longestStreak, totalDaysRead, streakEmoji } = useStreak()

  if (!user) {
    return <LoginScreen onLogin={loginWithGoogle} />
  }

  return (
    <div className="min-h-screen" style={{ background: '#FDFBF7', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          padding: 'max(48px, env(safe-area-inset-top)) 20px 24px',
          background: 'linear-gradient(180deg, #f5f0e8 0%, #FDFBF7 100%)',
          borderBottom: '1px solid rgba(74,93,78,0.08)',
        }}
      >
        {/* Avatar + name */}
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-16 h-16 rounded-full object-cover"
              style={{ border: '2px solid rgba(74,93,78,0.2)' }}
            />
          ) : (
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
              style={{ background: 'linear-gradient(135deg, #4A5D4E, #8B9E6E)', color: '#FDFBF7' }}
            >
              {user.displayName?.charAt(0) || '?'}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
              {user.displayName}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: '#6B7C63', fontFamily: "'Lora', serif" }}>
              {user.email}
            </p>
            {isPremium && (
              <span
                className="inline-block text-xs px-2.5 py-0.5 rounded-full mt-1 font-semibold"
                style={{ background: 'rgba(200,169,110,0.2)', color: '#C8A96E', fontFamily: "'Lora', serif" }}
              >
                ✦ Premium
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pt-5 pb-32 space-y-5">
        {/* Stats */}
        <div>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: '#4A5D4E' }}>
            Estatísticas
          </h2>
          <div className="flex gap-3">
            <StatCard value={`${streakEmoji} ${streak}`} label="Ofensiva atual" emoji="" />
            <StatCard value={longestStreak} label="Recorde" emoji="🏅" />
            <StatCard value={totalDaysRead} label="Dias lidos" emoji="📖" />
          </div>
        </div>

        {/* Settings */}
        <div>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: '#4A5D4E' }}>
            Configurações
          </h2>
          <div className="space-y-1">
            {[
              { label: 'Notificações diárias', sublabel: 'Lembrete às 7h da manhã', icon: '🔔' },
              { label: 'Tamanho da fonte', sublabel: 'Ajustar texto bíblico', icon: '🔤' },
              { label: 'Sobre o app', sublabel: 'Versão 0.1.0 · ACF', icon: 'ℹ️' },
            ].map(item => (
              <button
                key={item.label}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition-all active:scale-99"
                style={{ background: 'rgba(74,93,78,0.04)', border: 'none', cursor: 'pointer' }}
              >
                <span className="text-xl w-7 text-center">{item.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
                    {item.label}
                  </p>
                  <p className="text-xs" style={{ color: '#9E9E9E', fontFamily: "'Lora', serif" }}>
                    {item.sublabel}
                  </p>
                </div>
                <span style={{ color: '#C8C8C8' }}>›</span>
              </button>
            ))}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full py-3 rounded-2xl text-sm font-semibold transition-all active:scale-98"
          style={{
            background: 'transparent',
            border: '1px solid rgba(160,82,45,0.2)',
            color: '#A0522D',
            fontFamily: "'Lora', serif",
            cursor: 'pointer',
          }}
        >
          Sair da conta
        </button>
      </div>
    </div>
  )
}
