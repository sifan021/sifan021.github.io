import fs from 'fs'

const raw = JSON.parse(fs.readFileSync('scripts/lyrics-extracted-extra.json', 'utf8'))
const src = fs.readFileSync('src/pages/lyrics-data.js', 'utf8')
const data = JSON.parse(src.match(/=\s*(\{[\s\S]*\})\s*$/)[1])

const map = {
  '《排排坐》歌词.docx': '04',
  '《粉刷匠》歌词.docx': '06',
  '小老鼠上灯台（Funk版）歌词.docx': '15',
  '生日快乐说嗨嗨 歌词.docx': '20',
  '《手指变变操》歌词.docx': '23',
  '《清晨提神操》歌词.docx': '25',
  '《童趣律动操》歌词.docx': '27',
  '《表情来做操》歌词.docx': '29',
}

const clean = (lines) => lines.slice(1).filter((line) => {
  // 去掉段落标记行（[Verse] / [Chorus] 等）和纯英文舞台提示
  if (/^\[[^\]]*\]\s*$/.test(line)) return false
  if (/^\([A-Za-z][^)]*\)$/.test(line)) return false
  return true
})

for (const [name, no] of Object.entries(map)) {
  if (!raw[name] || raw[name][0]?.startsWith('__')) throw new Error('missing: ' + name)
  data[no] = clean(raw[name])
}

// 按 track 编号排序写入，方便查看
const ordered = {}
for (const k of Object.keys(data).sort((a, b) => Number(a) - Number(b))) ordered[k] = data[k]
fs.writeFileSync('src/pages/lyrics-data.js', 'export const lyricsMap = ' + JSON.stringify(ordered, null, 2) + '\n')
console.log('tracks with lyrics:', Object.keys(ordered).length)
console.log('new:', Object.entries(map).map(([_, no]) => `${no}:${ordered[no].length}`).join(' '))
