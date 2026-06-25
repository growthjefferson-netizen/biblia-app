// src/data/readingPlan.js
// ─────────────────────────────────────────────────────────────────
// Plano de leitura SEQUENCIAL — Bíblia completa, 4 capítulos por dia.
// O texto é carregado sob demanda da API (ver src/lib/bibleApi.js).
// ─────────────────────────────────────────────────────────────────
import { ALL_CHAPTERS, TOTAL_CHAPTERS } from './bibleBooks'

export const CHAPTERS_PER_DAY = 4

// Total de dias para ler a Bíblia inteira (1189 capítulos ÷ 4 = 298 dias)
export const TOTAL_DAYS = Math.ceil(TOTAL_CHAPTERS / CHAPTERS_PER_DAY)

/**
 * Retorna os capítulos do dia: lista de { book, slug, chapter }.
 */
export function getChaptersForDay(day) {
  const start = (day - 1) * CHAPTERS_PER_DAY
  return ALL_CHAPTERS.slice(start, start + CHAPTERS_PER_DAY)
}

/**
 * Monta um título amigável para o dia, ex: "Gênesis 1–4" ou "Gênesis 49–Êxodo 2".
 */
function buildTitle(chapters) {
  if (chapters.length === 0) return ''
  const first = chapters[0]
  const last = chapters[chapters.length - 1]
  if (first.book === last.book) {
    return first.chapter === last.chapter
      ? `${first.book} ${first.chapter}`
      : `${first.book} ${first.chapter}–${last.chapter}`
  }
  return `${first.book} ${first.chapter}–${last.book} ${last.chapter}`
}

/**
 * Metadados do dia (sem o texto): { day, title, chapters }.
 */
export function getPlanDay(day) {
  const clamped = Math.min(Math.max(day, 1), TOTAL_DAYS)
  const chapters = getChaptersForDay(clamped)
  return {
    day: clamped,
    title: buildTitle(chapters),
    chapters,
  }
}
