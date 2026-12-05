// 批量读取 public/videos 下视频的时长/分辨率，并抽取最亮的一帧作为封面。
// 用法：node scripts/import-video-covers.mjs
import ffmpegPath from 'ffmpeg-static'
import sharp from 'sharp'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'

const exec = promisify(execFile)
const root = process.cwd()

const videos = [
  ['douyin-1', 'video-douyin-1.jpg'],
  ['douyin-2', 'video-douyin-2.jpg'],
  ['douyin-3', 'video-douyin-3.jpg'],
  ['edit-1', 'video-edit-1.jpg'],
  ['edit-2', 'video-edit-2.jpg'],
  ['edit-3', 'video-edit-3.jpg'],
  ['edit-4', 'video-edit-4.jpg'],
  ['edit-5', 'video-edit-5.jpg'],
]

function parseDuration(stderr) {
  const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/)
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0
}

function parseSize(stderr) {
  const m = stderr.match(/Video:.*?(\d{2,4})x(\d{2,4})/)
  return m ? `${m[1]}x${m[2]}` : '?'
}

for (const [name, cover] of videos) {
  const input = path.join(root, 'public/videos', `${name}.mp4`)
  let info = ''
  try {
    await exec(ffmpegPath, ['-hide_banner', '-i', input])
  } catch (error) {
    info = error.stderr || ''
  }
  const duration = parseDuration(info)
  const size = parseSize(info)
  if (!duration) {
    console.log(`${name}: 无法读取时长，跳过`)
    continue
  }

  const times = [...new Set([3, Math.round(duration * 0.25), Math.round(duration * 0.5), Math.round(duration * 0.75)])]
    .filter((t) => t > 0 && t < duration)
  let best = { brightness: -1, buffer: null, time: 0 }
  for (const t of times) {
    const { stdout } = await exec(
      ffmpegPath,
      ['-hide_banner', '-loglevel', 'error', '-ss', String(t), '-i', input, '-frames:v', '1', '-vf', 'scale=480:-2', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'],
      { encoding: 'buffer', maxBuffer: 10 * 1024 * 1024 },
    )
    const stats = await sharp(stdout).stats()
    const brightness = (stats.channels[0].mean + stats.channels[1].mean + stats.channels[2].mean) / 3
    if (brightness > best.brightness) best = { brightness, buffer: stdout, time: t }
  }

  await sharp(best.buffer)
    .resize(480, 270, { fit: 'contain', background: '#000' })
    .jpeg({ quality: 82 })
    .toFile(path.join(root, 'public/assets', cover))

  const mm = String(Math.floor(duration / 60)).padStart(2, '0')
  const ss = String(Math.floor(duration % 60)).padStart(2, '0')
  console.log(`${name}: ${mm}:${ss} (${duration.toFixed(2)}s) ${size} | 封面 ${cover} @ ${best.time}s 亮度 ${Math.round(best.brightness)}`)
}
