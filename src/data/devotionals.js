// src/data/devotionals.js
// ─────────────────────────────────────────────────────────────────
// Devocionais reformados — UM POR DIA (365 dias).
//
// >>> CONTROLE DE PROGRESSO DA ESCRITA <<<
//   ✅ Dias 1–365 : COMPLETOS — TODOS OS DEVOCIONAIS FINALIZADOS
//
// Autores de dominio publico (Spurgeon, Calvino, Bunyan, Edwards, Lutero,
// Wesley, Agostinho, Owen, Ryle, Watson, M'Cheyne). Textos ORIGINAIS no
// espirito e teologia reformada desses autores. Formato: versiculo +
// reflexao (3 paragrafos) + oracao.
// ─────────────────────────────────────────────────────────────────
import { DEVOTIONALS_1_25 } from './devotionals_part1'
import { DEVOTIONALS_26_50 } from './devotionals_part2'
import { DEVOTIONALS_51_75 } from './devotionals_part3'
import { DEVOTIONALS_76_100 } from './devotionals_part4'
import { DEVOTIONALS_101_125 } from './devotionals_part5'
import { DEVOTIONALS_126_150 } from './devotionals_part6'
import { DEVOTIONALS_151_175 } from './devotionals_part7'
import { DEVOTIONALS_176_200 } from './devotionals_part8'
import { DEVOTIONALS_201_225 } from './devotionals_part9'
import { DEVOTIONALS_226_250 } from './devotionals_part10'
import { DEVOTIONALS_251_275 } from './devotionals_part11'
import { DEVOTIONALS_276_300 } from './devotionals_part12'
import { DEVOTIONALS_301_325 } from './devotionals_part13'
import { DEVOTIONALS_326_350 } from './devotionals_part14'
import { DEVOTIONALS_351_365 } from './devotionals_part15'

// Devocionais indexados por dia (1..365).
export const DEVOTIONALS_BY_DAY = {
  ...DEVOTIONALS_1_25,
  ...DEVOTIONALS_26_50,
  ...DEVOTIONALS_51_75,
  ...DEVOTIONALS_76_100,
  ...DEVOTIONALS_101_125,
  ...DEVOTIONALS_126_150,
  ...DEVOTIONALS_151_175,
  ...DEVOTIONALS_176_200,
  ...DEVOTIONALS_201_225,
  ...DEVOTIONALS_226_250,
  ...DEVOTIONALS_251_275,
  ...DEVOTIONALS_276_300,
  ...DEVOTIONALS_301_325,
  ...DEVOTIONALS_326_350,
  ...DEVOTIONALS_351_365,
}

// Ate que dia ja temos devocional proprio escrito
export const DEVOTIONALS_WRITTEN_UNTIL = Math.max(
  ...Object.keys(DEVOTIONALS_BY_DAY).map(Number)
)

// Lista dos devocionais prontos (para o fallback rotacionar)
const READY_LIST = Object.keys(DEVOTIONALS_BY_DAY)
  .map(Number).sort((a, b) => a - b)
  .map((d) => DEVOTIONALS_BY_DAY[d])

/**
 * Retorna o devocional do dia. Se o dia ja tem devocional proprio, usa-o.
 * Caso contrario, escolhe um dos prontos de forma estavel (mesmo dia -> mesmo
 * devocional), garantindo que nunca fique vazio ate completarmos os 365.
 */
export function getDevotionalForDay(day) {
  const d = Number(day) || 1
  if (DEVOTIONALS_BY_DAY[d]) return DEVOTIONALS_BY_DAY[d]
  // Fallback deterministico para dias ainda nao escritos
  const idx = (d - 1) % READY_LIST.length
  return READY_LIST[idx]
}

// Compatibilidade: alguns lugares antigos podem importar DEVOTIONALS
export const DEVOTIONALS = READY_LIST
