import fs from 'node:fs'

const RATE = 11025
const DURATION = 8
const NOTE_LEN = 2
const TOTAL = 31

const scales = [
  [261.63, 329.63, 392.0, 329.63, 261.63, 293.66, 329.63, 293.66],
  [293.66, 349.23, 440.0, 349.23, 329.63, 392.0, 349.23, 293.66],
  [220.0, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0, 196.0],
  [246.94, 293.66, 349.23, 293.66, 220.0, 261.63, 329.63, 261.63],
  [196.0, 246.94, 293.66, 392.0, 349.23, 293.66, 246.94, 220.0],
  [329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66, 261.63],
  [174.61, 220.0, 261.63, 329.63, 293.66, 261.63, 220.0, 196.0],
]

function writeWav(path, freqs) {
  const samples = RATE * DURATION
  const buffer = Buffer.alloc(44 + samples * 2)

  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + samples * 2, 4)
  buffer.write('WAVE', 8)
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(RATE, 24)
  buffer.writeUInt32LE(RATE * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(samples * 2, 40)

  for (let i = 0; i < samples; i++) {
    const t = i / RATE
    const noteIndex = Math.floor(t / NOTE_LEN) % freqs.length
    const freq = freqs[noteIndex]
    const local = t % NOTE_LEN
    const attack = Math.min(1, local * 12)
    const release = Math.min(1, (NOTE_LEN - local) * 2.5)
    const envelope = attack * release * 0.28
    const wave = Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(4 * Math.PI * freq * t)
    const value = Math.max(-1, Math.min(1, wave * envelope))
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2)
  }

  fs.writeFileSync(path, buffer)
}

fs.mkdirSync('public/audio', { recursive: true })

// 清理旧的占位音频
for (const file of fs.readdirSync('public/audio')) {
  if (file.startsWith('song-') && file.endsWith('.wav')) {
    fs.unlinkSync(`public/audio/${file}`)
  }
}

for (let i = 0; i < TOTAL; i++) {
  const base = scales[i % scales.length]
  const shift = Math.floor(i / scales.length) % 5 - 2
  const freqs = base.map((f) => f * Math.pow(2, shift / 12))
  const path = `public/audio/track-${String(i + 1).padStart(2, '0')}.wav`
  writeWav(path, freqs)
}

console.log(`wrote ${TOTAL} placeholder audio files`)
