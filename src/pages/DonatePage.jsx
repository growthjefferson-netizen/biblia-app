import DonationCard from '@/components/ui/DonationCard'

export default function DonatePage() {
  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 24px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-2xl" style={{ width:48, height:48, background:'rgba(var(--pd-brown-rgb),0.12)' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="var(--pd-brown)"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Doação</h1>
            <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>Ajude a manter o projeto vivo</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-5 pb-32">
        <DonationCard />

        <div className="mt-5 rounded-2xl p-5" style={{ background:'rgba(var(--pd-green-rgb),0.05)', border:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
          <p className="text-sm leading-relaxed text-center italic" style={{ fontFamily:"'Lora',serif", color:'var(--pd-green-soft)' }}>
            "Cada um contribua segundo propôs no seu coração, não com tristeza
            ou por necessidade; porque Deus ama ao que dá com alegria."
          </p>
          <p className="text-xs text-center mt-2 font-semibold" style={{ color:'var(--pd-gold)', fontFamily:"'Lora',serif" }}>2 Coríntios 9:7</p>
        </div>
      </div>
    </div>
  )
}
