import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

// Tela de LOGIN OBRIGATORIO — primeira pagina que a pessoa ve.
// So apos logar com Google ela acessa a leitura.
// Estruturada para receber e-mail/senha no futuro (espaco ja reservado).

export default function LoginPage() {
  const { loginWithGoogle } = useAuth()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  async function handleGoogle() {
    setBusy(true); setErr(null)
    try {
      await loginWithGoogle()
    } catch (e) {
      setErr('Nao foi possivel entrar. Tente novamente.')
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', maxWidth:480, margin:'0 auto' }}>
      {/* Bloco superior — identidade */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="flex items-center justify-center rounded-3xl mb-6" style={{ width:88, height:88, background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', boxShadow:'0 12px 40px rgba(var(--pd-green-rgb),0.3)' }}>
          <span style={{ fontSize:44 }}>🕊️</span>
        </div>
        <h1 className="text-3xl font-bold mb-3" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Escritura Diária</h1>
        <p className="text-base leading-relaxed mb-1 italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green)', maxWidth:300 }}>
          Bíblia cronológica em 365 dias
        </p>
        <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)', maxWidth:280 }}>
          com devocionais da tradição reformada
        </p>

        {/* Versiculo de abertura — a Palavra do Senhor */}
        <div className="mt-8 flex flex-col items-center" style={{ maxWidth:300 }}>
          <div className="w-8 h-px mb-4" style={{ background:'rgba(var(--pd-gold-rgb),0.5)' }} />
          <p className="text-base leading-relaxed italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', opacity:0.85 }}>
            "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho."
          </p>
          <p className="text-xs mt-3 font-semibold tracking-wide" style={{ fontFamily:"'Lora',serif", color:'var(--pd-gold)' }}>
            SALMOS 119:105
          </p>
          <div className="w-8 h-px mt-4" style={{ background:'rgba(var(--pd-gold-rgb),0.5)' }} />
        </div>
      </div>

      {/* Bloco inferior — acoes de login */}
      <div className="px-8" style={{ paddingBottom:'max(48px,env(safe-area-inset-bottom))' }}>
        <button onClick={handleGoogle} disabled={busy}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-full font-semibold transition-all active:scale-95"
          style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.2)', color:'var(--pd-text)', fontFamily:"'Lora',serif", boxShadow:'0 4px 16px rgba(var(--pd-text-rgb),0.1)', cursor: busy?'default':'pointer', opacity: busy?0.7:1 }}>
          {busy ? 'Entrando...' : (
            <>
              {/* Cores oficiais da marca Google — nao devem mudar com o tema */}
              <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Entrar com Google
            </>
          )}
        </button>

        {err && <p className="text-center text-xs mt-3" style={{ color:'var(--pd-brown)', fontFamily:"'Lora',serif" }}>{err}</p>}

        {/* Espaco reservado para e-mail/senha (futuro) */}
        {/* <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px" style={{ background:'rgba(74,93,78,0.15)' }} />
              <span className="text-xs" style={{ color:'#9E9E9E' }}>ou</span>
              <div className="flex-1 h-px" style={{ background:'rgba(74,93,78,0.15)' }} />
            </div>
            ...campos de e-mail e senha aqui... */}

        <p className="text-center text-xs mt-6 leading-relaxed" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>
          Seus grifos, anotações e progresso<br />são salvos com segurança na nuvem
        </p>
      </div>
    </div>
  )
}
