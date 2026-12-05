// 为竖屏视频重新抽取 9:16 封面（原 import-video-covers.mjs 输出的是 16:9 带黑边画布）。
// 用法：node scripts/regen-portrait-covers.mjs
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
]

function parseDuration(stderr) {
  const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/)
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0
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
      ['-hide_banner', '-loglevel', 'error', '-ss', String(t), '-i', input, '-frames:v', '1', '-vf', 'scale=-2:480', '-f', 'image2pipe', '-vcodec', 'mjpeg', 'pipe:1'],
      { encoding: 'buffer', maxBuffer: 10 * 1024 * 1024 },
    )
    const stats = await sharp(stdout).stats()
    const brightness = (stats.channels[0].mean + stats.channels[1].mean + stats.channels[2].mean) / 3
    if (brightness > best.brightness) best = { brightness, buffer: stdout, time: t }
  }

  await sharp(best.buffer)
    .resize(270, 480, { fit: 'cover' })
    .jpeg({ quality: 82 })
    .toFile(path.join(root, 'public/assets', cover))

  console.log(`${name}: 封面 ${cover} @ ${best.time}s 亮度 ${Math.round(best.brightness)}`)
}
