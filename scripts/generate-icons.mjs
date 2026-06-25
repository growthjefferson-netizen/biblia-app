// scripts/generate-icons.mjs
// Gera os ícones PWA (PNG) sem dependências externas, usando zlib do Node.
// Design: fundo verde (#4A5D4E) full-bleed (maskable) + cruz branca centralizada.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public')
mkdirSync(OUT_DIR, { recursive: true })

const BG = [74, 93, 78]      // #4A5D4E
const FG = [253, 251, 247]   // #FDFBF7 (branco quente)

function buildPNG(size) {
  const W = size, H = size
  const px = Buffer.alloc(W * H * 4)

  // Geometria da cruz (proporcional ao tamanho)
  const cx = W / 2
  const vBarW = W * 0.13          // largura da barra vertical
  const vBarTop = H * 0.20
  const vBarBot = H * 0.80
  const hBarH = H * 0.13          // altura da barra horizontal
  const hBarL = W * 0.30
  const hBarR = W * 0.70
  const hBarTop = H * 0.34        // posição da travessa (um pouco acima do centro)

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      let c = BG

      const inVBar = x >= cx - vBarW / 2 && x <= cx + vBarW / 2 && y >= vBarTop && y <= vBarBot
      const inHBar = x >= hBarL && x <= hBarR && y >= hBarTop && y <= hBarTop + hBarH
      if (inVBar || inHBar) c = FG

      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255
    }
  }

  // Adiciona o byte de filtro (0) no início de cada scanline
  const raw = Buffer.alloc(H * (1 + W * 4))
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0
    px.copy(raw, y * (1 + W * 4) + 1, y * W * 4, (y + 1) * W * 4)
  }

  const chunks = []
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  function crc32(buf) {
    let c = ~0
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i]
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1))
    }
    return ~c >>> 0
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0)
    const t = Buffer.from(type, 'ascii')
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
    return Buffer.concat([len, t, data, crc])
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  chunks.push(sig)
  chunks.push(chunk('IHDR', ihdr))
  chunks.push(chunk('IDAT', deflateSync(raw, { level: 9 })))
  chunks.push(chunk('IEND', Buffer.alloc(0)))
  return Buffer.concat(chunks)
}

const targets = [
  { name: 'pwa-512x512.png',     size: 512 },
  { name: 'pwa-192x192.png',     size: 192 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'favicon-32.png',      size: 32  },
]

for (const t of targets) {
  writeFileSync(join(OUT_DIR, t.name), buildPNG(t.size))
  console.log('✓', t.name, `(${t.size}x${t.size})`)
}
console.log('Ícones gerados em public/')
