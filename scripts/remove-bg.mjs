import sharp from 'sharp'

const [input, mode = 'white'] = process.argv.slice(2)
if (!input) {
  console.error('usage: node scripts/remove-bg.mjs <file> [white|checker]')
  process.exit(1)
}

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width, height, channels } = info
const visited = new Uint8Array(width * height)
const queue = []

function enqueue(x, y) {
  if (x < 0 || y < 0 || x >= width || y >= height) return
  const idx = y * width + x
  if (visited[idx]) return
  visited[idx] = 1
  queue.push(idx)
}

function isBackground(idx) {
  const r = data[idx * channels]
  const g = data[idx * channels + 1]
  const b = data[idx * channels + 2]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (mode === 'checker') {
    return min > 203 && max - min < 12
  }
  return min > 232 && max - min < 14
}

for (let x = 0; x < width; x++) {
  enqueue(x, 0)
  enqueue(x, height - 1)
}
for (let y = 0; y < height; y++) {
  enqueue(0, y)
  enqueue(width - 1, y)
}

let removed = 0
while (queue.length) {
  const idx = queue.pop()
  if (!isBackground(idx)) continue
  data[idx * channels + 3] = 0
  removed++
  const x = idx % width
  const y = Math.floor(idx / width)
  enqueue(x + 1, y)
  enqueue(x - 1, y)
  enqueue(x, y + 1)
  enqueue(x, y - 1)
}

await sharp(data, { raw: { width, height, channels } }).png().toFile(input)
console.log(`removed ${removed} pixels (${mode}) from ${input}`)
