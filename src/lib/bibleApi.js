// src/lib/bibleApi.js
// Busca o texto bíblico em português (Almeida — domínio público) da bible-api.com.
// Faz cache em memória e no localStorage para não rebaixar o mesmo capítulo.
import { getChaptersForDay } from '@/data/readingPlan'

const API_BASE = 'https://bible-api.com'
const TRANSLATION = 'almeida'
const CACHE_PREFIX = 'bible:'

const memoryCache = new Map()

function cacheKey(slug, chapter) {
  return `${CACHE_PREFIX}${slug}:${chapter}`
}

function readCache(slug, chapter) {
  const key = cacheKey(slug, chapter)
  if (memoryCache.has(key)) return memoryCache.get(key)
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      memoryCache.set(key, parsed)
      return parsed
    }
  } catch { /* ignora */ }
  return null
}

function writeCache(slug, chapter, verses) {
  const key = cacheKey(slug, chapter)
  memoryCache.set(key, verses)
  try {
    localStorage.setItem(key, JSON.stringify(verses))
  } catch { /* localStorage cheio: ignora */ }
}

/**
 * Busca um único capítulo → array de { v, text }.
 */
async function fetchChapter(slug, chapter) {
  const cached = readCache(slug, chapter)
  if (cached) return cached

  const url = `${API_BASE}/${encodeURIComponent(`${slug} ${chapter}`)}?translation=${TRANSLATION}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Falha ao carregar ${slug} ${chapter} (HTTP ${res.status})`)

  const data = await res.json()
  const verses = (data.verses || []).map(v => ({
    v: v.verse,
    text: (v.text || '').trim(),
  }))

  writeCache(slug, chapter, verses)
  return verses
}

/**
 * Busca todas as passagens (capítulos) de um dia do plano.
 * Retorna: [{ book, slug, chapter, verses: [{ v, text }] }]
 */
export async function fetchDayPassages(day) {
  const chapters = getChaptersForDay(day)
  const results = await Promise.all(
    chapters.map(async (ch) => ({
      book: ch.book,
      slug: ch.slug,
      chapter: ch.chapter,
      verses: await fetchChapter(ch.slug, ch.chapter),
    }))
  )
  return results
}
