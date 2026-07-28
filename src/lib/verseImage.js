// src/lib/verseImage.js
// Gera uma imagem (PNG) de um versiculo grifado, com a identidade visual
// do app, para compartilhar no WhatsApp/status. Sempre usa a paleta CLARA
// do app (nao acompanha o tema escuro do aparelho) — e uma peca de
// conteudo compartilhavel, deve parecer igual pra quem recebe.

const SIZE = 1080

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

async function drawVerseCanvas({ text, reference, userName }) {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready } catch {}
  }

  const bg = ctx.createLinearGradient(0, 0, 0, SIZE)
  bg.addColorStop(0, '#f5f0e8')
  bg.addColorStop(1, '#FDFBF7')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, SIZE, SIZE)

  ctx.strokeStyle = 'rgba(200,169,110,0.35)'
  ctx.lineWidth = 3
  ctx.strokeRect(36, 36, SIZE - 72, SIZE - 72)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#C8A96E'
  ctx.font = '48px Georgia, serif'
  ctx.fillText('✦', SIZE / 2, 190)

  // Texto do versiculo, com fonte que diminui ate caber na area central
  const maxWidth = SIZE - 200
  const quoted = `"${text}"`
  let fontSize = 58
  let lines = []
  do {
    ctx.font = `italic 500 ${fontSize}px 'Lora', Georgia, serif`
    lines = wrapText(ctx, quoted, maxWidth)
    fontSize -= 2
  } while (lines.length * (fontSize + 30) > 620 && fontSize > 26)

  ctx.fillStyle = '#2D2D2D'
  const lineHeight = fontSize + 30
  const startY = SIZE / 2 - (lines.length * lineHeight) / 2 + fontSize / 2
  lines.forEach((line, i) => ctx.fillText(line, SIZE / 2, startY + i * lineHeight))

  ctx.font = "bold 32px 'Lora', Georgia, serif"
  ctx.fillStyle = '#A0522D'
  ctx.fillText(reference.toUpperCase(), SIZE / 2, startY + lines.length * lineHeight + 54)

  ctx.strokeStyle = 'rgba(74,93,78,0.25)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(SIZE / 2 - 60, SIZE - 172)
  ctx.lineTo(SIZE / 2 + 60, SIZE - 172)
  ctx.stroke()

  ctx.font = "bold 30px 'Lora', Georgia, serif"
  ctx.fillStyle = '#4A5D4E'
  ctx.fillText('🕊️ Escritura Diária', SIZE / 2, SIZE - 118)

  if (userName) {
    ctx.font = "22px 'Lora', Georgia, serif"
    ctx.fillStyle = '#9E9E9E'
    ctx.fillText(`Compartilhado por ${userName}`, SIZE / 2, SIZE - 78)
  }

  return canvas
}

/**
 * Gera a imagem do versiculo e compartilha (Web Share API com arquivo,
 * quando suportado) ou baixa a imagem como fallback (desktop).
 */
export async function shareVerseImage({ text, reference, userName }) {
  const canvas = await drawVerseCanvas({ text, reference, userName })
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.95))
  if (!blob) return { ok: false, reason: 'Não foi possível gerar a imagem.' }

  const fileName = `escritura-diaria-${Date.now()}.png`
  const file = new File([blob], fileName, { type: 'image/png' })

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Escritura Diária', text: `"${text}" — ${reference}` })
      return { ok: true, mode: 'share' }
    } catch (e) {
      if (e.name === 'AbortError') return { ok: false, mode: 'cancelled' }
      // segue para o fallback de download abaixo
    }
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return { ok: true, mode: 'download' }
}
