import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, '../public/assets')

const SCALE = 2
const K = [47, 42, 69, 255]
const W = [255, 250, 242, 255]
const F = [255, 224, 231, 255]
const P = [246, 201, 210, 255]
const R = [217, 120, 131, 255]
const Y = [247, 226, 168, 255]

const hand = [
  '...KRKRK......',
  '...KWKWKRK....',
  '...KWKWKWKRK..',
  '...KWKWKWKWK..',
  '...KWKWKWKWK..',
  '...KWKWKWKWK..',
  '...KWKWKWKWK..',
  '..KKKKKKKKK...',
  '.KWKWWWWWWK...',
  '.KWKWWWWWWK...',
  '..KKWWWWWWK...',
  '..KWWWWWWWK...',
  '..KWWWWWPPK...',
  '....KKKKKK....',
]

const handHover = [
  '...KRKRK......',
  '...KWKWKRK..S.',
  '...KWKWKWKRKSS',
  '...KWKWKWKWK.S',
  '...KWKWKWKWK..',
  '...KWKWKWKWK..',
  '...KWKWKWKWK..',
  '..KKKKKKKKK...',
  '.KWKFFFFFFK...',
  '.KWKFFFFFFK...',
  '..KKFFFFFFK...',
  '..KFFFFFFFK...',
  '..KFFFFFPPK...',
  '....KKKKKK....',
]

const palettes = {
  default: { K, W, P, R },
  hover: { K, F, P, R, S: Y },
}

async function render(art, palette, filename) {
  const size = art.length * SCALE
  const pixels = Buffer.alloc(size * size * 4)

  art.forEach((row, y) => {
    row.split('').forEach((token, x) => {
      const color = palette[token]
      if (!color) return
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const offset = ((y * SCALE + dy) * size + x * SCALE + dx) * 4
          pixels[offset] = color[0]
          pixels[offset + 1] = color[1]
          pixels[offset + 2] = color[2]
          pixels[offset + 3] = color[3]
        }
      }
    })
  })

  await sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
    .png()
    .toFile(path.join(outDir, filename))
}

await render(hand, palettes.default, 'pixel-hand.png')
await render(handHover, palettes.hover, 'pixel-hand-hover.png')
console.log('Cursors generated:', 'pixel-hand.png', 'pixel-hand-hover.png')
