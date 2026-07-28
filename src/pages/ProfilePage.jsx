import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useStreak } from '@/hooks/useStreak'
import { useTheme } from '@/hooks/useTheme'
import { clearBibleCache } from '@/lib/bibleApi'
import { enableDailyReminder } from '@/lib/reminders'
import FocusOverlay from '@/components/ui/FocusOverlay'
import DonationCard from '@/components/ui/DonationCard'
import { PlanContent } from '@/pages/PlanPage'
import { JournalContent } from '@/pages/JournalPage'

function StatBlock({ value, label, icon }) {
  return (
    <div className="flex-1 rounded-2xl py-4 text-center" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', boxShadow:'0 1px 8px rgba(var(--pd-text-rgb),0.03)' }}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold leading-none" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{value}</div>
      <div className="text-xs mt-1.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>{label}</div>
    </div>
  )
}

function Row({ icon, title, subtitle, onClick, danger, chevron, highlight }) {
  return (
    <button onClick={onClick} disabled={!onClick}
      className="w-full flex items-center gap-3 p-4 rounded-2xl text-left transition-all active:scale-99"
      style={{
        background: highlight ? 'linear-gradient(135deg,var(--pd-cream),var(--pd-cream-2))' : 'var(--pd-surface)',
        border: highlight ? '1px solid rgba(var(--pd-gold-rgb),0.4)' : '1px solid rgba(var(--pd-green-rgb),0.08)',
        cursor: onClick?'pointer':'default',
      }}>
      <div className="flex items-center justify-center rounded-xl flex-shrink-0" style={{ width:40, height:40, background: danger?'rgba(var(--pd-brown-rgb),0.1)': highlight?'rgba(var(--pd-gold-rgb),0.2)':'rgba(var(--pd-green-rgb),0.08)' }}>
        <span className="text-lg">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ fontFamily:"'Lora',serif", color: danger?'var(--pd-brown)': highlight?'var(--pd-brown)':'var(--pd-text)' }}>{title}</p>
        {subtitle && <p className="text-xs mt-0.5" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>{subtitle}</p>}
      </div>
      {chevron && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--pd-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}><path d="M9 18l6-6-6-6"/></svg>}
    </button>
  )
}

export default function ProfilePage() {
  const { user, profile, logout, deleteAccount } = useAuth()
  const { streak, longestStreak, totalDaysRead, emoji } = useStreak()
  const { isDark, toggle } = useTheme()
  const nav = useNavigate()
  const [popup, setPopup] = useState(null) // null | 'diario' | 'plano' | 'doar' | 'excluir'
  const [deleting, setDeleting] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const firstName = (user?.displayName || profile?.name || 'irmão').split(' ')[0]

  async function handleDeleteAccount() {
    setDeleting(true)
    try {
      await deleteAccount()
      // Sucesso: o onAuthStateChanged detecta a conta apagada e volta pro login sozinho.
    } catch (e) {
      setDeleting(false)
      alert('Não foi possível excluir a conta agora. Saia e entre de novo, depois tente mais uma vez.')
    }
  }

  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      {/* Cabecalho do perfil */}
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 28px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <div className="flex flex-col items-center text-center">
          {user?.photoURL && !photoFailed
            ? <img src={user.photoURL} alt="" onError={() => setPhotoFailed(true)} className="w-20 h-20 rounded-full object-cover mb-3" style={{ border:'3px solid var(--pd-surface)', boxShadow:'0 4px 16px rgba(var(--pd-green-rgb),0.2)' }} />
            : <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold mb-3" style={{ background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-light))', color:'var(--pd-bg)', boxShadow:'0 4px 16px rgba(var(--pd-green-rgb),0.2)' }}>{firstName.charAt(0)}</div>}
          <h1 className="text-xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{user?.displayName || firstName}</h1>
          {user?.email && <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>{user.email}</p>}
        </div>
      </div>

      <div className="px-4 pt-5 pb-32 space-y-6">
        {/* Estatisticas */}
        <div>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3 px-1" style={{ color:'var(--pd-green)' }}>Minha caminhada</h2>
          <div className="flex gap-3">
            <StatBlock value={streak} label="Ofensiva" icon={emoji} />
            <StatBlock value={longestStreak} label="Recorde" icon="🏅" />
            <StatBlock value={totalDaysRead} label="Dias lidos" icon="📖" />
          </div>
        </div>

        {/* Versiculo de encorajamento */}
        <div className="rounded-2xl p-5 text-center" style={{ background:'rgba(var(--pd-gold-rgb),0.1)', border:'1px solid rgba(var(--pd-gold-rgb),0.25)' }}>
          <p className="text-sm leading-relaxed italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-brown-dark)' }}>
            "Não se aparte da tua boca o livro desta lei; antes medita nele dia e noite."
          </p>
          <p className="text-xs mt-2 font-semibold tracking-wide" style={{ color:'var(--pd-gold)', fontFamily:"'Lora',serif" }}>JOSUÉ 1:8</p>
        </div>

        {/* Atalhos — abrem num popup, sem sair do Perfil */}
        <div>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3 px-1" style={{ color:'var(--pd-green)' }}>Acesso rápido</h2>
          <div className="space-y-2">
            <Row icon="❤️" title="Apoiar o projeto" subtitle="Ajude a manter o app gratuito" onClick={() => setPopup('doar')} chevron highlight />
            <Row icon="📔" title="Meu diário espiritual" subtitle="Seus grifos e anotações reunidos" onClick={() => setPopup('diario')} chevron />
            <Row icon="📅" title="Meu plano de leitura" subtitle="Acompanhe sua jornada nos 365 dias" onClick={() => setPopup('plano')} chevron />
          </div>
        </div>

        {/* Configuracoes */}
        <div>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3 px-1" style={{ color:'var(--pd-green)' }}>Configurações</h2>
          <div className="space-y-2">
            <Row icon={isDark ? '☀️' : '🌙'} title={isDark ? 'Modo claro' : 'Modo escuro'} subtitle="Muda a aparência para leitura noturna"
              onClick={toggle} />
            <Row icon="⏰" title="Lembrete diário" subtitle="Notificação a partir das 6h (app instalado)"
              onClick={async () => {
                const res = await enableDailyReminder()
                alert(res.ok ? 'Lembrete ativado! 🕊️' : res.reason)
              }} />
            <Row icon="🗑️" title="Limpar cache de leitura" subtitle="Libera memória usada pela leitura"
              onClick={async () => { await clearBibleCache(); alert('Cache de leitura limpo.') }} />
            <Row icon="ℹ️" title="Sobre o app" subtitle="Versão 1.1.0 · Bíblia ACF" onClick={() => nav('/sobre')} chevron />
          </div>
        </div>

        {/* Sair */}
        <button onClick={logout} className="w-full py-3.5 rounded-2xl text-sm font-semibold active:scale-98 transition-all" style={{ background:'transparent', border:'1px solid rgba(var(--pd-brown-rgb),0.25)', color:'var(--pd-brown)', fontFamily:"'Lora',serif", cursor:'pointer' }}>
          Sair da conta
        </button>

        {/* Excluir conta — de proposito discreto, e uma acao irreversivel */}
        <button onClick={() => setPopup('excluir')} className="w-full py-1 text-center text-xs" style={{ background:'none', border:'none', color:'var(--pd-text-faint)', fontFamily:"'Lora',serif", textDecoration:'underline', cursor:'pointer' }}>
          Excluir minha conta permanentemente
        </button>

        <p className="text-center text-xs leading-relaxed pt-1" style={{ color:'var(--pd-text-faint)', fontFamily:"'Lora',serif" }}>
          Feito com fé para a glória de Deus 🕊️
        </p>
      </div>

      <FocusOverlay open={popup === 'doar'} onClose={() => setPopup(null)} label="ACESSO RÁPIDO" title="Apoiar o Projeto" accent="var(--pd-brown)">
        <div className="px-4 pt-4"><DonationCard /></div>
      </FocusOverlay>
      <FocusOverlay open={popup === 'diario'} onClose={() => setPopup(null)} label="ACESSO RÁPIDO" title="Meu Diário Espiritual" accent="var(--pd-gold)">
        <JournalContent />
      </FocusOverlay>
      <FocusOverlay open={popup === 'plano'} onClose={() => setPopup(null)} label="ACESSO RÁPIDO" title="Meu Plano de Leitura" accent="var(--pd-green)">
        <PlanContent />
      </FocusOverlay>
      <FocusOverlay open={popup === 'excluir'} onClose={() => !deleting && setPopup(null)} label="CONTA" title="Excluir minha conta" accent="var(--pd-brown)">
        <div className="px-5 pt-4 pb-6 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="text-base font-bold mb-2" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Isso não pode ser desfeito</h2>
          <p className="text-sm leading-relaxed mb-6" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text-dim)' }}>
            Sua conta, seus grifos, anotações e todo o progresso de leitura serão apagados permanentemente. Não temos como recuperar depois disso.
          </p>
          <button onClick={handleDeleteAccount} disabled={deleting}
            className="w-full py-3.5 rounded-full text-sm font-bold mb-3 transition-all active:scale-95"
            style={{ background:'var(--pd-brown)', color:'var(--pd-bg)', border:'none', cursor: deleting?'default':'pointer', opacity: deleting?0.7:1 }}>
            {deleting ? 'Excluindo...' : 'Sim, excluir permanentemente'}
          </button>
          <button onClick={() => setPopup(null)} disabled={deleting}
            className="w-full py-3 rounded-full text-sm font-semibold"
            style={{ background:'none', border:'none', color:'var(--pd-text-muted)', fontFamily:"'Lora',serif", cursor: deleting?'default':'pointer' }}>
            Cancelar
          </button>
        </div>
      </FocusOverlay>
    </div>
  )
}
