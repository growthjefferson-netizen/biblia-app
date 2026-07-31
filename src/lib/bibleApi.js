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
// Estratégia de performance: cada livro é um arquivo JSON separado.
// O Metro (bundler do Expo/React Native) não suporta import dinâmico
// por padrão de arquivo (glob) como o Vite — por isso o mapa abaixo é
// estático, um require() por livro. O Metro ainda faz lazy-evaluation
// de cada require na primeira chamada, então o custo de parse só
// acontece quando o livro é de fato lido.
// ─────────────────────────────────────────────────────────────────

import bookIndex from '../data/bible/_index.json'

const bookLoaders = {
  gn: () => require('../data/bible/gn.json'),
  ex: () => require('../data/bible/ex.json'),
  lv: () => require('../data/bible/lv.json'),
  nm: () => require('../data/bible/nm.json'),
  dt: () => require('../data/bible/dt.json'),
  js: () => require('../data/bible/js.json'),
  jz: () => require('../data/bible/jz.json'),
  rt: () => require('../data/bible/rt.json'),
  '1sm': () => require('../data/bible/1sm.json'),
  '2sm': () => require('../data/bible/2sm.json'),
  '1rs': () => require('../data/bible/1rs.json'),
  '2rs': () => require('../data/bible/2rs.json'),
  '1cr': () => require('../data/bible/1cr.json'),
  '2cr': () => require('../data/bible/2cr.json'),
  ed: () => require('../data/bible/ed.json'),
  ne: () => require('../data/bible/ne.json'),
  et: () => require('../data/bible/et.json'),
  job: () => require('../data/bible/job.json'),
  sl: () => require('../data/bible/sl.json'),
  pv: () => require('../data/bible/pv.json'),
  ec: () => require('../data/bible/ec.json'),
  ct: () => require('../data/bible/ct.json'),
  is: () => require('../data/bible/is.json'),
  jr: () => require('../data/bible/jr.json'),
  lm: () => require('../data/bible/lm.json'),
  ez: () => require('../data/bible/ez.json'),
  dn: () => require('../data/bible/dn.json'),
  os: () => require('../data/bible/os.json'),
  jl: () => require('../data/bible/jl.json'),
  am: () => require('../data/bible/am.json'),
  ob: () => require('../data/bible/ob.json'),
  jn: () => require('../data/bible/jn.json'),
  mq: () => require('../data/bible/mq.json'),
  na: () => require('../data/bible/na.json'),
  hc: () => require('../data/bible/hc.json'),
  sf: () => require('../data/bible/sf.json'),
  ag: () => require('../data/bible/ag.json'),
  zc: () => require('../data/bible/zc.json'),
  ml: () => require('../data/bible/ml.json'),
  mt: () => require('../data/bible/mt.json'),
  mc: () => require('../data/bible/mc.json'),
  lc: () => require('../data/bible/lc.json'),
  jo: () => require('../data/bible/jo.json'),
  at: () => require('../data/bible/at.json'),
  rm: () => require('../data/bible/rm.json'),
  '1co': () => require('../data/bible/1co.json'),
  '2co': () => require('../data/bible/2co.json'),
  gl: () => require('../data/bible/gl.json'),
  ef: () => require('../data/bible/ef.json'),
  fp: () => require('../data/bible/fp.json'),
  cl: () => require('../data/bible/cl.json'),
  '1ts': () => require('../data/bible/1ts.json'),
  '2ts': () => require('../data/bible/2ts.json'),
  '1tm': () => require('../data/bible/1tm.json'),
  '2tm': () => require('../data/bible/2tm.json'),
  tt: () => require('../data/bible/tt.json'),
  fm: () => require('../data/bible/fm.json'),
  hb: () => require('../data/bible/hb.json'),
  tg: () => require('../data/bible/tg.json'),
  '1pe': () => require('../data/bible/1pe.json'),
  '2pe': () => require('../data/bible/2pe.json'),
  '1jo': () => require('../data/bible/1jo.json'),
  '2jo': () => require('../data/bible/2jo.json'),
  '3jo': () => require('../data/bible/3jo.json'),
  jd: () => require('../data/bible/jd.json'),
  ap: () => require('../data/bible/ap.json'),
}

// Cache em memória (evita reprocessar o mesmo livro na mesma sessão)
const memCache = {}

/**
 * Carrega um livro inteiro (objeto { "1": [...], "2": [...] }).
 */
async function loadBook(abbrev) {
  if (memCache[abbrev]) return memCache[abbrev]
  const loader = bookLoaders[abbrev]
  if (!loader) throw new Error(`BOOK_NOT_FOUND_${abbrev}`)
  const data = loader()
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
