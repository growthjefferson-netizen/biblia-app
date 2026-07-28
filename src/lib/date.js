// src/lib/date.js
// Data local do usuario (YYYY-MM-DD). NUNCA use toISOString() para "qual dia
// e hoje": toISOString() converte para UTC, entao em fusos negativos (Brasil,
// UTC-3) o dia vira ~3h mais cedo do que a meia-noite local.
export function localDateISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function localYesterdayISO(date = new Date()) {
  const d = new Date(date)
  d.setDate(d.getDate() - 1)
  return localDateISO(d)
}

// Formata uma data "YYYY-MM-DD" para exibicao (ex: "12 de março").
// Constroi o Date com ano/mes/dia (nao via string ISO) para nao reabrir
// o mesmo problema de fuso horario que localDateISO evita.
export function formatShortDatePtBR(isoDate) {
  if (!isoDate) return null
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
}
