// src/lib/bibleApi.js
// ─────────────────────────────────────────────────────────────────
// Texto bíblico EMBUTIDO no app (ACF — Almeida Corrigida Fiel).
// Fonte: thiagobodruk/biblia (JSON). 66 livros, 31.106 versículos.
//
// Por que embutido e não API:
//   - Funciona 100% OFFLINE (essencial para app nativo)
//   - Carregamento instantâneo, sem depender de servidor de terceiro
//   - Nunca quebra se uma API externa cair
//
// Estratégia de performance: cada livro é um arquivo JSON separado,
// carregado sob demanda (dynamic import). O bundler (Vite) gera um
// chunk por livro — o app só baixa o livro que o usuário está lendo,
// e o navegador cacheia para as próximas vezes.
// ─────────────────────────────────────────────────────────────────

import bookIndex from '../data/bible/_index.json'

// Glob dos arquivos de livro. Vite transforma cada um num chunk lazy.
const bookLoaders = import.meta.glob('../data/bible/*.json')

// Cache em memória (evita reimportar o mesmo livro na mesma sessão)
const memCache = {}

function loaderKey(abbrev) {
  return `../data/bible/${abbrev}.json`
}

/**
 * Carrega um livro inteiro (objeto { "1": [...], "2": [...] }).
 */
async function loadBook(abbrev) {
  if (memCache[abbrev]) return memCache[abbrev]
  const key = loaderKey(abbrev)
  const loader = bookLoaders[key]
  if (!loader) throw new Error(`BOOK_NOT_FOUND_${abbrev}`)
  const mod = await loader()
  const data = mod.default || mod
  memCache[abbrev] = data
  return data
}

/**
 * Busca um capítulo. Retorna { book, abbrev, chapter, verses: [{v, text}] }
 * (mesma interface que o app já consome)
 */
export async function fetchChapter(abbrev, chapter) {
  const book = await loadBook(abbrev)
  const verses = book[String(chapter)] || []
  return {
    book: BOOK_NAMES[abbrev] || abbrev.toUpperCase(),
    abbrev,
    chapter,
    verses,
  }
}

/**
 * Busca múltiplos capítulos (um dia pode ter várias passagens).
 */
export async function fetchPassages(passages) {
  const results = []
  for (const passage of passages) {
    for (const ch of passage.chapters) {
      results.push(await fetchChapter(passage.abbrev, ch))
    }
  }
  return results
}

/**
 * Mantida por compatibilidade. Como o texto agora é local, não há
 * cache externo para limpar — apenas zera o cache em memória.
 */
export async function clearBibleCache() {
  for (const k of Object.keys(memCache)) delete memCache[k]
  return true
}

/**
 * Interpreta um verseRef salvo (formato "{abbrev}{capitulo}_{versiculo}",
 * ex: "gn1_1", "1co3_5") e retorna { abbrev, chapter, verseNum }.
 * O abbrev pode comecar com digito (1co, 2sm...), entao nao da pra usar
 * regex simples — comparamos contra a lista real de abreviacoes conhecidas.
 */
function parseVerseRef(ref) {
  const [left, verseStr] = ref.split('_')
  const abbrev = Object.keys(BOOK_NAMES).find((a) => left.startsWith(a) && /^\d+$/.test(left.slice(a.length)))
  if (!abbrev) return null
  const chapter = Number(left.slice(abbrev.length))
  const verseNum = Number(verseStr)
  if (!chapter || !verseNum) return null
  return { abbrev, chapter, verseNum }
}

/**
 * Resolve um verseRef salvo (grifo/anotacao) de volta para o texto do
 * versiculo + referencia legivel. Usado no Diario Espiritual.
 */
export async function resolveVerse(ref) {
  const parsed = parseVerseRef(ref)
  if (!parsed) return null
  const { abbrev, chapter, verseNum } = parsed
  try {
    const book = await loadBook(abbrev)
    const verses = book[String(chapter)] || []
    const verse = verses.find((v) => v.v === verseNum)
    if (!verse) return null
    return {
      abbrev, chapter, verseNum, text: verse.text,
      bookName: BOOK_NAMES[abbrev] || abbrev.toUpperCase(),
      reference: `${BOOK_NAMES[abbrev] || abbrev.toUpperCase()} ${chapter}:${verseNum}`,
    }
  } catch {
    return null
  }
}

// Nomes completos dos livros (para exibição)
export const BOOK_NAMES = {
  gn: 'Gênesis', ex: 'Êxodo', lv: 'Levítico', nm: 'Números', dt: 'Deuteronômio',
  js: 'Josué', jz: 'Juízes', rt: 'Rute', '1sm': '1 Samuel', '2sm': '2 Samuel',
  '1rs': '1 Reis', '2rs': '2 Reis', '1cr': '1 Crônicas', '2cr': '2 Crônicas',
  ed: 'Esdras', ne: 'Neemias', et: 'Ester', job: 'Jó', sl: 'Salmos', pv: 'Provérbios',
  ec: 'Eclesiastes', ct: 'Cânticos', is: 'Isaías', jr: 'Jeremias', lm: 'Lamentações',
  ez: 'Ezequiel', dn: 'Daniel', os: 'Oseias', jl: 'Joel', am: 'Amós', ob: 'Obadias',
  jn: 'Jonas', mq: 'Miqueias', na: 'Naum', hc: 'Habacuque', sf: 'Sofonias',
  ag: 'Ageu', zc: 'Zacarias', ml: 'Malaquias', mt: 'Mateus', mc: 'Marcos',
  lc: 'Lucas', jo: 'João', at: 'Atos', rm: 'Romanos', '1co': '1 Coríntios',
  '2co': '2 Coríntios', gl: 'Gálatas', ef: 'Efésios', fp: 'Filipenses', cl: 'Colossenses',
  '1ts': '1 Tessalonicenses', '2ts': '2 Tessalonicenses', '1tm': '1 Timóteo',
  '2tm': '2 Timóteo', tt: 'Tito', fm: 'Filemom', hb: 'Hebreus', tg: 'Tiago',
  '1pe': '1 Pedro', '2pe': '2 Pedro', '1jo': '1 João', '2jo': '2 João',
  '3jo': '3 João', jd: 'Judas', ap: 'Apocalipse',
}

// Quantidade de capitulos por livro (mesma ordem canonica de BOOK_NAMES —
// os 39 primeiros sao do Antigo Testamento, os 27 seguintes do Novo).
export const BOOKS = Object.keys(BOOK_NAMES).map((abbrev, i) => ({
  abbrev,
  name: BOOK_NAMES[abbrev],
  chapters: bookIndex[abbrev],
  testament: i < 39 ? 'AT' : 'NT',
}))

/**
 * Capitulo anterior/proximo, atravessando para o livro vizinho quando
 * chega no fim/inicio do livro atual. dir = 1 (proximo) ou -1 (anterior).
 * Usado pela leitura livre da Biblia Completa.
 */
export function getAdjacentChapter(abbrev, chapter, dir) {
  const idx = BOOKS.findIndex((b) => b.abbrev === abbrev)
  if (idx === -1) return null
  if (dir > 0) {
    if (chapter < BOOKS[idx].chapters) return { abbrev, chapter: chapter + 1 }
    const next = BOOKS[idx + 1]
    return next ? { abbrev: next.abbrev, chapter: 1 } : null
  }
  if (chapter > 1) return { abbrev, chapter: chapter - 1 }
  const prev = BOOKS[idx - 1]
  return prev ? { abbrev: prev.abbrev, chapter: prev.chapters } : null
}
