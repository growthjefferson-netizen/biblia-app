// src/pages/LoginPage.jsx
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export default function LoginPage() {
  const { loginWithGoogle } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleLogin() {
    try {
      setLoading(true)
      setError(null)
      await loginWithGoogle()
    } catch {
      setError('Não foi possível entrar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: 'linear-gradient(180deg, #f5f0e8 0%, #FDFBF7 60%, #FDFBF7 100%)', maxWidth: 480, margin: '0 auto' }}
    >
      {/* Top decorative area */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16 pb-8">

        {/* Logo / Icon */}
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg"
          style={{ background: 'linear-gradient(135deg, #4A5D4E, #6B7C63)' }}
        >
          <span style={{ fontSize: 38 }}>🕊️</span>
        </div>

        {/* Title */}
        <h1
          className="text-3xl font-bold text-center mb-2"
          style={{ fontFamily: "'Lora', serif", color: '#2D2D2D', lineHeight: 1.2 }}
        >
          Palavra Diária
        </h1>
        <p
          className="text-base text-center mb-2"
          style={{ fontFamily: "'Lora', serif", color: '#6B7C63', fontStyle: 'italic' }}
        >
          Bíblia Cronológica
        </p>

        {/* Verse */}
        <div
          className="mt-6 mb-10 px-5 py-4 rounded-2xl text-center"
          style={{ background: 'rgba(74,93,78,0.07)', border: '1px solid rgba(74,93,78,0.12)', maxWidth: 320 }}
        >
          <p
            className="text-sm leading-relaxed italic"
            style={{ fontFamily: "'Lora', serif", color: '#4A5D4E' }}
          >
            "A tua palavra é lâmpada que ilumina os meus passos e luz que clareia o meu caminho."
          </p>
          <p className="text-xs mt-2 font-semibold" style={{ color: '#C8A96E', fontFamily: "'Lora', serif" }}>
            Salmos 119:105
          </p>
        </div>

        {/* Features list */}
        <div className="w-full space-y-3 mb-10" style={{ maxWidth: 300 }}>
          {[
            { icon: '📖', text: 'Plano de leitura cronológico completo' },
            { icon: '✦', text: 'Devocionais da tradição reformada' },
            { icon: '🔖', text: 'Grifos e anotações salvos na nuvem' },
            { icon: '🔥', text: 'Ofensiva diária de leitura' },
          ].map(item => (
            <div key={item.text} className="flex items-center gap-3">
              <span className="text-lg w-6 text-center flex-shrink-0">{item.icon}</span>
              <span className="text-sm" style={{ fontFamily: "'Lora', serif", color: '#6B7C63' }}>
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="px-6 pb-12 flex flex-col items-center gap-4">
        {error && (
          <p className="text-sm text-center" style={{ color: '#c0392b', fontFamily: "'Lora', serif" }}>
            {error}
          </p>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="flex items-center justify-center gap-3 rounded-full font-semibold transition-all active:scale-95 w-full"
          style={{
            maxWidth: 340,
            padding: '16px 24px',
            background: '#FFFFFF',
            border: '1px solid rgba(74,93,78,0.2)',
            color: '#2D2D2D',
            fontFamily: "'Lora', serif",
            fontSize: '1rem',
            boxShadow: '0 4px 20px rgba(45,45,45,0.12)',
            cursor: loading ? 'default' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? (
            <span>Entrando...</span>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Entrar com Google
            </>
          )}
        </button>

        <p
          className="text-xs text-center leading-relaxed"
          style={{ color: '#B0B0B0', fontFamily: "'Lora', serif", maxWidth: 280 }}
        >
          Seus dados são salvos com segurança.<br />Nenhuma senha necessária.
        </p>
      </div>
    </div>
  )
}
