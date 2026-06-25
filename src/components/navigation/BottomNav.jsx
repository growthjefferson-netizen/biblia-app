// src/components/navigation/BottomNav.jsx
import { useLocation, useNavigate } from 'react-router-dom'

const TABS = [
  { path: '/',        icon: '📖', label: 'Hoje' },
  { path: '/plano',   icon: '📅', label: 'Meu Plano' },
  { path: '/perfil',  icon: '👤', label: 'Perfil' },
]

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 flex justify-around"
      style={{
        width: 'min(480px, 100vw)',
        background: 'rgba(253,251,247,0.95)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(74,93,78,0.1)',
        padding: '10px 0 max(20px, env(safe-area-inset-bottom))',
        zIndex: 100,
      }}
    >
      {TABS.map(tab => {
        const active = location.pathname === tab.path
        return (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className="flex flex-col items-center gap-1 px-6 rounded-xl transition-all duration-200 active:scale-95"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <span style={{ fontSize: 22, opacity: active ? 1 : 0.38, transition: 'opacity 0.2s' }}>
              {tab.icon}
            </span>
            <span
              className="text-xs tracking-wide"
              style={{
                fontFamily: "'Lora', serif",
                color: active ? '#4A5D4E' : '#999',
                fontWeight: active ? 700 : 400,
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </span>
            {active && (
              <div
                className="w-1 h-1 rounded-full"
                style={{ background: '#4A5D4E' }}
              />
            )}
          </button>
        )
      })}
    </nav>
  )
}
