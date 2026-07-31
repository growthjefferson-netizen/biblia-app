// src/data/milestones.js
// Marcos de sequencia (streak) celebrados na Home e no futuro modal de
// celebracao. Cada marco tem emoji, titulo curto e um versiculo de apoio.
export const MILESTONES = {
  3: { emoji: '🌱', title: 'Três dias na Palavra' },
  7: { emoji: '🔥', title: 'Uma semana inteira' },
  14: { emoji: '⚡', title: 'Duas semanas de fidelidade' },
  30: { emoji: '🏆', title: 'Um mês na Palavra' },
  50: { emoji: '👑', title: 'Cinquenta dias' },
  100: { emoji: '💎', title: 'Cem dias seguidos' },
  200: { emoji: '🌟', title: 'Duzentos dias' },
  365: { emoji: '🎉', title: 'Um ano inteiro' },
}

export const MILESTONE_STEPS = Object.keys(MILESTONES).map(Number).sort((a, b) => a - b)

export function getReachedMilestones(streak) {
  return MILESTONE_STEPS.filter((step) => streak >= step).map((step) => ({ step, ...MILESTONES[step] }))
}

export function getMilestone(streak) {
  return MILESTONES[streak] || null
}
