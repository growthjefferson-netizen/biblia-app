// src/lib/divineSpeech.js
// Heuristica de padrao de texto para detectar fala direta de Jesus ou de
// Deus/o SENHOR num verso da ACF, e colorir esse trecho de forma sutil.
//
// LIMITACAO REAL: o texto biblico nao vem marcado com "quem fala" nem usa
// aspas para discurso direto. Por isso so conseguimos detectar com confianca
// o verso ONDE a pista de atribuicao aparece ("disse Jesus:", "disse o
// SENHOR:" etc) — discursos longos que se estendem por varios versos (ex:
// Sermao do Monte) so tem o verso de abertura colorido, pois nao ha como
// saber com seguranca onde a fala continua sem repetir a pista. Preferimos
// deixar de colorir um trecho real a colorir por engano uma fala que nao e
// de Jesus/Deus.

// Os verbos de atribuicao usam classe [Xx] (em vez da flag /i) porque
// "SENHOR" precisa continuar em maiusculas EXATAS — e o que distingue o
// titulo divino (Javé) de um "Senhor" comum (ex: alguem chamando Jesus de
// "senhor" por educacao), entao nao podemos aplicar case-insensitive no
// padrao inteiro.
const JESUS_CUES = [
  /[Dd]isse[- ]lhes?\s+(?:\S+\s+){0,2}Jesus\b/,
  /[Rr]espondeu[- ]lhes?\s+(?:\S+\s+){0,2}Jesus\b/,
  /Jesus\s+lhes?\s+[Dd]isse\b/,
  /Jesus\s+lhes?\s+[Rr]espondeu\b/,
  /Jesus\s+[Rr]espondeu\b/,
  /[Dd]isse\s+Jesus\b/,
  /Jesus\s+[Dd]isse[- ]lhes?\b/,
  /[Cc]lamou\s+Jesus\b/,
  /[Ee]xclamou\s+Jesus\b/,
  /[Bb]radou\s+Jesus\b/,
]

const GOD_CUES = [
  /[Dd]isse[- ]lhes?\s+(?:\S+\s+){0,2}Deus\b/,
  /Deus\s+lhes?\s+[Dd]isse\b/,
  /Deus\s+[Dd]isse[- ]lhes?\b/,
  /[Dd]isse\s+Deus\b/,
  /[Ff]alou\s+Deus\b/,
  /[Dd]isse\s+(?:lhes?\s+)?o\s+SENHOR\b/,
  /o\s+SENHOR\s+lhes?\s+[Dd]isse\b/,
  /o\s+SENHOR\s+[Dd]isse\b/,
  /o\s+SENHOR\s+[Ff]alou\b/,
  /[Aa]ssim\s+diz\s+o\s+SENHOR\b/,
  /[Dd]iz\s+o\s+SENHOR\b/,
  /[Rr]espondeu(?:-lhe)?\s+o\s+SENHOR\b/,
  /[Dd]isse\s+o\s+Senhor\s+Deus\b/,
]

function earliestMatch(text, patterns) {
  let best = null
  for (const re of patterns) {
    const m = text.match(re)
    if (m && (best === null || m.index < best.index)) best = m
  }
  return best
}

/**
 * Divide o texto de um verso em segmentos { text, kind }, onde kind e
 * 'jesus' | 'god' | null. So marca um trecho quando ha uma pista de
 * atribuicao seguida de ':' dentro do MESMO verso.
 */
export function splitDivineSpeech(text) {
  const jesusMatch = earliestMatch(text, JESUS_CUES)
  const godMatch = earliestMatch(text, GOD_CUES)

  let match = null
  let kind = null
  if (jesusMatch && (!godMatch || jesusMatch.index <= godMatch.index)) {
    match = jesusMatch; kind = 'jesus'
  } else if (godMatch) {
    match = godMatch; kind = 'god'
  }

  if (!match) return [{ text, kind: null }]

  const cueEnd = match.index + match[0].length
  const colonIdx = text.indexOf(':', cueEnd)
  if (colonIdx === -1) return [{ text, kind: null }]

  const speechStart = colonIdx + 1
  const nextColonIdx = text.indexOf(':', speechStart)
  const speechEnd = nextColonIdx === -1 ? text.length : nextColonIdx

  const before = text.slice(0, speechStart)
  const speech = text.slice(speechStart, speechEnd)
  const after = text.slice(speechEnd)

  if (!speech.trim()) return [{ text, kind: null }]

  const segments = [{ text: before, kind: null }, { text: speech, kind }]
  if (after) segments.push({ text: after, kind: null })
  return segments
}
