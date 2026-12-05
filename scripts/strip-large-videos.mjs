import { unlinkSync } from 'node:fs'

// Cloudflare Pages 单个静态文件上限 25 MiB。这两个视频由 GitHub Pages 提供，
// 所以从 Pages 构建产物中移除，其余站点资源仍由 Cloudflare 托管。
const oversized = [
  'dist/videos/variety-melody-full.mp4',
  'dist/videos/douyin-3.mp4',
]

for (const file of oversized) {
  try {
    unlinkSync(file)
    console.log(`Removed from Pages build: ${file}`)
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error(`Failed to remove ${file}:`, error)
      process.exit(1)
    }
  }
}
