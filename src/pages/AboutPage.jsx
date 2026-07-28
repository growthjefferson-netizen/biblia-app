export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ background:'var(--pd-bg)', maxWidth:480, margin:'0 auto' }}>
      <div style={{ padding:'max(48px,env(safe-area-inset-top)) 20px 24px', background:'linear-gradient(180deg,var(--pd-cream),var(--pd-bg))', borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center rounded-3xl mb-3" style={{ width:64, height:64, background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))' }}>
            <span style={{ fontSize:32 }}>🕊️</span>
          </div>
          <h1 className="text-xl font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>Escritura Diária</h1>
          <p className="text-xs mt-0.5" style={{ color:'var(--pd-green-soft)', fontFamily:"'Lora',serif" }}>Bíblia cronológica em 365 dias</p>
        </div>
      </div>

      <div className="px-5 pt-6 pb-32 space-y-6">
        <section>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color:'var(--pd-green)' }}>A proposta</h2>
          <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>
            O Escritura Diária existe para ajudar você a ler a Bíblia inteira em um ano, na ordem em
            que os acontecimentos se desenrolam — da Criação ao Apocalipse. Cada dia traz a
            passagem do plano e um devocional da tradição reformada (Spurgeon, Calvino, Bunyan,
            Ryle e outros), todos de domínio público, para acompanhar a leitura com profundidade
            teológica e simplicidade.
          </p>
        </section>

        <section>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color:'var(--pd-green)' }}>A versão bíblica</h2>
          <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>
            O texto usado é a <strong>Almeida Corrigida Fiel (ACF)</strong>, uma tradução
            tradicional e amplamente respeitada nas igrejas de língua portuguesa. Ela vem embutida
            no aplicativo — a leitura funciona 100% offline, sem depender de internet.
          </p>
        </section>

        <section>
          <h2 className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color:'var(--pd-green)' }}>Gratuito, sempre</h2>
          <p className="text-sm leading-relaxed" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>
            O aplicativo é e sempre será gratuito. Ele é mantido por doações voluntárias via Pix —
            nenhum recurso (leitura, devocionais, grifos ou anotações) fica atrás de qualquer
            cobrança.
          </p>
        </section>

        <p className="text-center text-xs leading-relaxed pt-2" style={{ color:'var(--pd-text-faint)', fontFamily:"'Lora',serif" }}>
          Feito com fé para a glória de Deus 🕊️<br />Versão 1.1.0
        </p>
      </div>
    </div>
  )
}
