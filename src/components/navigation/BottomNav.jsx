import { useLocation, useNavigate } from 'react-router-dom'

// Icones SVG (padrao profissional, escalam bem em telas nativas)
const ICONS = {
  hoje: (a) => <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={a?2.3:1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  biblia: (a) => <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={a?2.3:1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M12 7c-1.5-1.2-4-1.7-6-1.7-1 0-1.7.1-2.5.3v13.6c.8-.2 1.5-.3 2.5-.3 2 0 4.5.5 6 1.7m0-13.6c1.5-1.2 4-1.7 6-1.7 1 0 1.7.1 2.5.3v13.6c-.8-.2-1.5-.3-2.5-.3-2 0-4.5.5-6 1.7m0-13.6v13.6"/></svg>,
  perfil: (a) => <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={a?2.3:1.8} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/></svg>,
}

const TABS = [
  { path:'/', key:'hoje', label:'Hoje' },
  { path:'/biblia', key:'biblia', label:'Bíblia' },
  { path:'/perfil', key:'perfil', label:'Perfil' },
]

export default function BottomNav() {
  const loc = useLocation(); const nav = useNavigate()
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 flex justify-center gap-12"
      style={{ width:'min(480px,100vw)', background:'rgba(var(--pd-bg-rgb),0.95)', backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)', borderTop:'1px solid rgba(var(--pd-green-rgb),0.1)', padding:'10px 0 max(20px,env(safe-area-inset-bottom))', zIndex:100 }}>
      {TABS.map((t) => {
        const active = loc.pathname === t.path
        const color = active ? 'var(--pd-green)' : 'var(--pd-text-muted)'
        return (
          <button key={t.path} onClick={() => nav(t.path)}
            className="flex flex-col items-center gap-1 px-4 transition-all active:scale-90"
            style={{ background:'none', border:'none', cursor:'pointer', color, opacity: active?1:0.55 }}>
            {ICONS[t.key](active)}
            <span className="text-xs tracking-wide" style={{ fontFamily:"'Lora',serif", color, fontWeight: active?700:400 }}>{t.label}</span>
            {active && <div className="w-1 h-1 rounded-full" style={{ background:color }} />}
          </button>
        )
      })}
    </nav>
  )
}
