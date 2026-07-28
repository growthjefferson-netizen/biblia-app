// src/components/ui/DonationCard.jsx
// Cartao de doacao via Pix (estatico, gratuito, sem intermediarios).
//
// >>> A CHAVE PIX fica em src/lib/pixConfig.js — edite la para trocar <<<
//
// O QR Code e GERADO AUTOMATICAMENTE a partir do payload. Se voce trocar
// a chave no pixConfig.js, o QR se atualiza sozinho.
import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { PIX_PAYLOAD, PIX_KEY_DISPLAY, PIX_KEY_TYPE, PIX_RECEIVER } from '@/lib/pixConfig'

export default function DonationCard() {
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')

  // Gera o QR Code a partir do payload Pix
  useEffect(() => {
    QRCode.toDataURL(PIX_PAYLOAD, {
      width: 320, margin: 1,
      // Cores fixas de proposito: o QR precisa ser escuro-sobre-claro para
      // escanear de forma confiavel, independente do tema do app.
      color: { dark: '#2D2D2D', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    }).then(setQrDataUrl).catch(() => setQrDataUrl(''))
  }, [])

  async function copyPix() {
    try {
      await navigator.clipboard.writeText(PIX_PAYLOAD)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = PIX_PAYLOAD
      ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.focus(); ta.select()
      try { document.execCommand('copy') } catch {}
      document.body.removeChild(ta)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="rounded-3xl overflow-hidden" style={{ background:'linear-gradient(135deg,var(--pd-cream),var(--pd-cream-2))', border:'1px solid rgba(var(--pd-gold-rgb),0.25)' }}>
      <div className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center justify-center rounded-2xl flex-shrink-0" style={{ width:46, height:46, background:'rgba(var(--pd-brown-rgb),0.12)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--pd-brown)"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </div>
          <div>
            <h3 className="text-base font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Apoie o Escritura Diária</h3>
            <p className="text-xs" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>Mantenha o app gratuito para todos</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed mb-5" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text-dim)' }}>
          Este app é mantido com amor e sem cobrar nada. Se ele tem te abençoado,
          considere uma doação livre via Pix, de qualquer valor. Cada contribuição
          ajuda a levar a Palavra a mais pessoas.
        </p>

        {/* QR Code sempre visivel — fundo branco fixo (mesma razao das cores do QR acima) */}
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-2xl bg-white" style={{ boxShadow:'0 4px 16px rgba(0,0,0,0.08)' }}>
            {qrDataUrl
              ? <img src={qrDataUrl} alt="QR Code Pix para doação" width={172} height={172} style={{ display:'block' }} />
              : <div style={{ width:172, height:172 }} className="flex items-center justify-center animate-pulse"><span className="text-xs" style={{ color:'var(--pd-text-muted)' }}>Gerando QR...</span></div>}
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-3 rounded-xl mb-3" style={{ background:'rgba(var(--pd-surface-rgb),0.7)' }}>
          <div className="min-w-0">
            <p className="text-xs" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>Chave Pix ({PIX_KEY_TYPE})</p>
            <p className="text-sm font-semibold" style={{ color:'var(--pd-text)', fontFamily:"'Lora',serif", wordBreak:'break-all', lineHeight:1.3 }}>{PIX_KEY_DISPLAY}</p>
          </div>
          <span className="text-xs px-2 py-1 rounded-full flex-shrink-0 ml-2" style={{ background:'rgba(var(--pd-green-rgb),0.1)', color:'var(--pd-green)', fontWeight:600 }}>{PIX_RECEIVER}</span>
        </div>

        <button onClick={copyPix}
          className="w-full py-3.5 rounded-full text-sm font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
          style={{ background: copied?'var(--pd-green-soft)':'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', color:'var(--pd-bg)', fontFamily:"'Lora',serif", border:'none', cursor:'pointer', boxShadow:'0 4px 16px rgba(var(--pd-green-rgb),0.3)' }}>
          {copied
            ? <>✓ Código Pix copiado!</>
            : <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copiar código Pix (copia e cola)</>}
        </button>

        <p className="text-center text-xs mt-3 leading-relaxed" style={{ color:'var(--pd-text-muted)', fontFamily:"'Lora',serif" }}>
          Abra o app do seu banco, escolha Pix e escaneie o QR<br />ou cole o código copiado. Que Deus te abençoe!
        </p>
      </div>
    </div>
  )
}
