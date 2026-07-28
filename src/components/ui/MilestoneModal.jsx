import { useEffect, useState } from 'react'
import { pushBackHandler } from '@/lib/backHandlerStack'

// Celebracao de marcos da ofensiva. Cada marco tem emoji, titulo e versiculo.
export const MILESTONES = {
  3:   { emoji: '🌱', title: 'Três dias na Palavra!', text: 'Um hábito santo está nascendo. Continue regando.', verse: '"Lâmpada para os meus pés é tua palavra." — Sl 119:105' },
  7:   { emoji: '🔥', title: 'Uma semana inteira!', text: 'Sete dias seguidos diante da Palavra. Deus honra a constância.', verse: '"Bem-aventurado o homem que... na lei do Senhor medita de dia e de noite." — Sl 1:1-2' },
  14:  { emoji: '⚡', title: 'Duas semanas de fidelidade!', text: 'A disciplina está virando deleite.', verse: '"Quanto amo eu a tua lei! É a minha meditação em todo o dia." — Sl 119:97' },
  30:  { emoji: '🏆', title: 'Um mês na Palavra!', text: 'Trinta dias seguidos. Poucos chegam até aqui — a graça te trouxe.', verse: '"A tua palavra guardei no meu coração." — Sl 119:11' },
  50:  { emoji: '👑', title: 'Cinquenta dias!', text: 'Sua alma está sendo alimentada dia após dia.', verse: '"Achadas as tuas palavras, logo as comi." — Jr 15:16' },
  100: { emoji: '💎', title: 'CEM dias seguidos!', text: 'Cem manhãs diante do Senhor. Que testemunho de perseverança!', verse: '"Mais desejáveis são do que o ouro." — Sl 19:10' },
  200: { emoji: '🌟', title: 'Duzentos dias!', text: 'Sua constância é inspiração. A Palavra habita ricamente em você.', verse: '"A palavra de Cristo habite em vós abundantemente." — Cl 3:16' },
  365: { emoji: '🎉', title: 'UM ANO INTEIRO!', text: 'Você atravessou a Bíblia inteira, da Criação ao Apocalipse. Glória a Deus!', verse: '"Combati o bom combate, acabei a carreira, guardei a fé." — 2Tm 4:7' },
}

export function getMilestone(streak) {
  return MILESTONES[streak] || null
}

export default function MilestoneModal({ milestone, streak, onClose }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (milestone) requestAnimationFrame(() => setShow(true))
    else setShow(false)
  }, [milestone])

  // Botao voltar do Android fecha a celebracao em vez de sair do app
  useEffect(() => {
    if (!milestone) return
    return pushBackHandler(onClose)
  }, [milestone, onClose])

  if (!milestone) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center px-6" style={{ zIndex:400 }}>
      <div className="absolute inset-0 transition-opacity duration-500" style={{ background:'rgba(var(--pd-text-rgb),0.65)', opacity: show?1:0, backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div className="relative w-full rounded-3xl p-8 text-center transition-all duration-500" style={{
        maxWidth:340, background:'linear-gradient(180deg,var(--pd-bg),var(--pd-cream))',
        transform: show?'scale(1) translateY(0)':'scale(0.8) translateY(30px)', opacity: show?1:0,
        boxShadow:'0 24px 80px rgba(0,0,0,0.35)', border:'1px solid rgba(var(--pd-gold-rgb),0.4)' }}>

        <div className="mx-auto mb-4 flex items-center justify-center rounded-full" style={{ width:88, height:88, background:'linear-gradient(135deg,rgba(var(--pd-gold-rgb),0.25),rgba(var(--pd-gold-rgb),0.1))', border:'2px solid rgba(var(--pd-gold-rgb),0.5)', fontSize:44, animation:'checkPop 0.6s' }}>
          {milestone.emoji}
        </div>

        <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color:'var(--pd-gold)' }}>Marco alcançado</p>
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)' }}>{milestone.title}</h2>
        <div className="inline-block px-4 py-1 rounded-full mb-4" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }}>
          <span className="text-sm font-bold" style={{ color:'var(--pd-green)' }}>🔥 {streak} dias seguidos</span>
        </div>
        <p className="text-sm leading-relaxed mb-4" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text-dim)' }}>{milestone.text}</p>
        <p className="text-xs italic leading-relaxed mb-6 px-2" style={{ fontFamily:"'Lora',serif", color:'var(--pd-brown-dark)' }}>{milestone.verse}</p>

        <button onClick={onClose} className="w-full py-3.5 rounded-full text-sm font-bold active:scale-95 transition-all" style={{ background:'linear-gradient(135deg,var(--pd-green),var(--pd-green-soft))', color:'var(--pd-bg)', border:'none', cursor:'pointer', boxShadow:'0 6px 20px rgba(var(--pd-green-rgb),0.35)' }}>
          Amém! 🙏
        </button>
      </div>
    </div>
  )
}
