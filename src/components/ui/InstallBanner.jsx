import { useState, useEffect } from 'react'
import { Capacitor } from '@capacitor/core'
import { enableDailyReminder, reminderSupport } from '@/lib/reminders'

// Banner de instalacao do PWA + ativacao do lembrete diario.
// - Android/Chrome: usa o prompt nativo (beforeinstallprompt)
// - iPhone/Safari: mostra instrucoes manuais (Compartilhar > Adicionar a Tela)
// - Ja instalado: oferece ativar o lembrete diario das 6h
// Dispensavel; volta a aparecer apos 7 dias.

const DISMISS_KEY = 'pd-install-dismissed'
const REMINDER_KEY = 'pd-reminder-on'
const DAYS_7 = 7 * 24 * 60 * 60 * 1000

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

// Dentro do app nativo (Android/iOS via Capacitor) o app ja esta "instalado"
// por definicao — nao faz sentido nenhum oferecer instalar um PWA.
const isNative = Capacitor.isNativePlatform()

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [dismissed, setDismissed] = useState(() => {
    const t = Number(localStorage.getItem(DISMISS_KEY) || 0)
    return Date.now() - t < DAYS_7
  })
  const [installed, setInstalled] = useState(isStandalone())
  const [showIOSHelp, setShowIOSHelp] = useState(false)
  const [reminderOn, setReminderOn] = useState(() => localStorage.getItem(REMINDER_KEY) === '1')
  const [reminderMsg, setReminderMsg] = useState(null)

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setDeferredPrompt(e) }
    const onInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
    setDismissed(true)
  }

  async function handleInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') setInstalled(true)
      setDeferredPrompt(null)
    } else if (isIOS()) {
      setShowIOSHelp(true)
    }
  }

  async function handleReminder() {
    const res = await enableDailyReminder()
    if (res.ok) {
      localStorage.setItem(REMINDER_KEY, '1')
      setReminderOn(true)
      setReminderMsg('Lembrete ativado! 🕊️')
    } else {
      setReminderMsg(res.reason)
    }
  }

  if (isNative || dismissed) return null

  // ── Estado: JA INSTALADO → oferecer o lembrete diario ──
  if (installed) {
    if (reminderOn || !reminderSupport().possible) return null
    return (
      <div className="mx-4 mt-4 rounded-2xl p-4 flex items-center gap-3" style={{ background:'rgba(var(--pd-green-rgb),0.06)', border:'1px solid rgba(var(--pd-green-rgb),0.15)' }}>
        <span style={{ fontSize:26 }}>⏰</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Lembrete diário da Palavra</p>
          <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>
            {reminderMsg || 'Receba um toque todo dia a partir das 6h'}
          </p>
        </div>
        {!reminderMsg && (
          <button onClick={handleReminder} className="px-3.5 py-2 rounded-full text-xs font-bold flex-shrink-0" style={{ background:'var(--pd-green)', color:'var(--pd-bg)', border:'none', cursor:'pointer' }}>Ativar</button>
        )}
        <button onClick={dismiss} className="flex-shrink-0" style={{ background:'none', border:'none', color:'var(--pd-text-muted)', cursor:'pointer', fontSize:18, lineHeight:1 }} aria-label="Dispensar">×</button>
      </div>
    )
  }

  // ── Estado: NAO INSTALADO → convite para instalar ──
  return (
    <>
      <div className="mx-4 mt-4 rounded-2xl p-4" style={{ background:'linear-gradient(135deg,var(--pd-cream),var(--pd-cream-2))', border:'1px solid rgba(var(--pd-gold-rgb),0.3)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-xl flex-shrink-0" style={{ width:44, height:44, background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))' }}>
            <span style={{ fontSize:22 }}>🕊️</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Instale o Escritura Diária</p>
            <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>Acesso direto da tela inicial, como um app</p>
          </div>
          <button onClick={handleInstall} className="px-3.5 py-2 rounded-full text-xs font-bold flex-shrink-0" style={{ background:'var(--pd-green)', color:'var(--pd-bg)', border:'none', cursor:'pointer' }}>Instalar</button>
          <button onClick={dismiss} className="flex-shrink-0" style={{ background:'none', border:'none', color:'var(--pd-text-muted)', cursor:'pointer', fontSize:18, lineHeight:1 }} aria-label="Dispensar">×</button>
        </div>
      </div>

      {/* Instrucoes iOS (nao existe prompt nativo no Safari) */}
      {showIOSHelp && (
        <div className="fixed inset-0 flex items-end justify-center" style={{ zIndex:300, background:'rgba(var(--pd-text-rgb),0.5)' }} onClick={() => setShowIOSHelp(false)}>
          <div className="w-full rounded-t-3xl p-6 pb-10" style={{ maxWidth:480, background:'var(--pd-bg)' }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 text-center" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Instalar no iPhone</h3>
            <ol className="space-y-3 text-sm" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>
              <li className="flex gap-3"><span className="font-bold" style={{ color:'var(--pd-green)' }}>1.</span> Toque no botão <strong>Compartilhar</strong> <span style={{ color:'var(--pd-green)' }}>(quadrado com seta ↑)</span> na barra do Safari</li>
              <li className="flex gap-3"><span className="font-bold" style={{ color:'var(--pd-green)' }}>2.</span> Role e toque em <strong>"Adicionar à Tela de Início"</strong></li>
              <li className="flex gap-3"><span className="font-bold" style={{ color:'var(--pd-green)' }}>3.</span> Toque em <strong>"Adicionar"</strong> no canto superior</li>
            </ol>
            <button onClick={() => setShowIOSHelp(false)} className="w-full mt-6 py-3 rounded-full text-sm font-bold" style={{ background:'var(--pd-green)', color:'var(--pd-bg)', border:'none', cursor:'pointer' }}>Entendi</button>
          </div>
        </div>
      )}
    </>
  )
}
