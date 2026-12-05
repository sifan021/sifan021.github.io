import fs from 'fs'

const asrRaw = JSON.parse(fs.readFileSync('scripts/asr-timings.json', 'utf8'))
const lyricsSrc = fs.readFileSync('src/pages/lyrics-data.js', 'utf8')
const lyricsMap = JSON.parse(lyricsSrc.match(/=\s*(\{[\s\S]*\})\s*$/)[1])

const DIGITS = { 0: '零', 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九' }
const HOMOPHONE = [
  [/咿|依|咦/g, '咿'], [/哟|吆|呦/g, '哟'], [/嘿|嗨/g, '嘿'],
  [/麦吉|麦鸡|麦姐|麦节/g, '麦咭'], [/卖萌萌|麦萌萌/g, '麦萌萌'],
  [/逛/g, '晃'], [/照照/g, '瞧瞧'], [/油叫/g, '友交'],
  [/勾/g, '钩'], [/河里/g, '合力'], [/镰到/g, '练到'],
  [/相钟/g, '像钟'], [/要挺直/g, '腰挺直'], [/学武功/g, '学悟空'],
  [/保全力|高拳力|多正气|做正气/g, '抱拳礼做整齐'],
  [/尖叫/g, '尖角'], [/三件糖|三件堂/g, '伞剑糖'], [/边疆/g, '边'],
  [/旋转/g, '弦章'], [/人的复杂/g, '人人皆孤岛的复杂'], [/拉用/g, '拉拢'],
  [/没离场/g, '名利场'], [/繁梦/g, '繁忙的生活'], [/驰骋/g, '赤诚'],
  [/黄花/g, '谎话'], [/经济有/g, '荆棘拥'],
  [/下不不繁华/g, '踩荆棘拥盛夏奔赴繁花'], [/原有轨道/g, '原有归档'],
  [/小小长巷落余光在唱/g, '小小畅想梦与光在场'], [/逐义航行/g, '主义横行'],
  [/问接除外做一生来逞强/g, '稳稳接住爱做英雄爱逞强'],
  [/动动美|动动每/g, '动动眉'], [/小美/g, '小眉'], [/甩甩儿|甩甩耳/g, '扇扇耳'],
  [/洗脑/g, '嬉闹'], [/哼着走走走/g, '横着走走走'], [/咚咚小老鼠/g, '吱吱吱小老鼠'],
]
const normalize = (s) => {
  let t = String(s).replace(/[\s，。！？、；：,.:!?~～♪♫"'“”—…（）()《》]/g, '')
  t = t.replace(/[0-9]/g, (d) => DIGITS[d])
  for (const [re, to] of HOMOPHONE) t = t.replace(re, to)
  return t
}

const lcs = (a, b) => {
  let prev = new Array(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0)
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1])
    }
    prev = cur
  }
  return prev[b.length]
}

const parseTime = (m, s) => Number(m) * 60 + Number(s)

const result = {}
const report = []

for (const [no, sentencesRaw] of Object.entries(asrRaw)) {
  const lyrics = lyricsMap[no]
  if (!lyrics) continue

  const sentences = sentencesRaw.map((line) => {
    const m = line.match(/^\[(\d+):([\d.]+),(\d+):([\d.]+)\]\s*(.*)$/)
    if (!m) return null
    return { start: parseTime(m[1], m[2]), end: parseTime(m[3], m[4]), text: normalize(m[5]) }
  }).filter(Boolean)

  // 把 ASR 全部句子拼成字符流，每个字符带 start/end 时间（句内线性插值）
  const stream = []
  sentences.forEach((s, si) => {
    const chars = [...s.text]
    chars.forEach((c, i) => {
      const t0 = s.start + (s.end - s.start) * (i / chars.length)
      const t1 = s.start + (s.end - s.start) * ((i + 1) / chars.length)
      stream.push({ c, t0, t1, si })
    })
  })

  const times = []
  let cursor = 0
  lyrics.forEach((line) => {
    const target = normalize(line)
    const len = target.length
    let best = null
    let bestScore = 0
    // 滑窗：窗口长度允许 -35% ~ +70%，容忍识别漏字/多字
    // 评分以「歌词被覆盖的比例」为准，避免长 ASR 句把短歌词行稀释成低分
    const minLen = Math.max(2, Math.floor(len * 0.65))
    const maxLen = Math.ceil(len * 1.7)
    for (let start = cursor; start < stream.length; start++) {
      for (let wlen = minLen; wlen <= maxLen; wlen++) {
        if (start + wlen > stream.length) break
        const window = stream.slice(start, start + wlen).map((x) => x.c).join('')
        const score = lcs(target, window) / len
        if (score > bestScore) { bestScore = score; best = { start, wlen } }
      }
      // 就近匹配：找到足够好的位置就停，避免重复歌词跳到后面段落
      if (bestScore >= 0.8) break
    }
    if (best && bestScore >= 0.72) {
      const a = stream[best.start]
      const b = stream[best.start + best.wlen - 1]
      times.push([a.t0, b.t1])
      cursor = best.start + best.wlen
    } else {
      times.push(null)
    }
  })

  // 未匹配行：用前后已匹配点做线性插值
  const known = times.map((t, i) => (t ? i : -1)).filter((i) => i >= 0)
  if (known.length) {
    for (let i = 0; i < times.length; i++) {
      if (times[i]) continue
      const before = [...known].reverse().find((k) => k < i)
      const after = known.find((k) => k > i)
      if (before !== undefined && after !== undefined) {
        const t0 = times[before][1]
        const t1 = times[after][0]
        const gap = (t1 - t0) / (after - before)
        times[i] = [t0 + gap * (i - before - 1), t0 + gap * (i - before)]
      } else if (before !== undefined) {
        const step = (times[before][1] - times[before][0]) || 1.5
        times[i] = [times[before][1], times[before][1] + step]
      } else {
        const step = (times[after][1] - times[after][0]) || 1.5
        times[i] = [Math.max(0, times[after][0] - step * (after - i)), times[after][0] - step * (after - i - 1)]
      }
    }
  } else {
    const total = sentences.at(-1).end - sentences[0].start
    const step = total / times.length
    times.forEach((_, i) => { times[i] = [sentences[0].start + step * i, sentences[0].start + step * (i + 1)] })
  }

  // 单调递增 & 四舍五入
  for (let i = 1; i < times.length; i++) {
    if (times[i][0] < times[i - 1][1]) times[i][0] = times[i - 1][1]
    if (times[i][1] <= times[i][0]) times[i][1] = times[i][0] + 0.4
  }
  const matched = times.filter(Boolean).length
  result[no] = times.map(([a, b]) => [Math.round(a * 10) / 10, Math.round(b * 10) / 10])
  report.push(`${no}: 时间轴 ${result[no][0][0]}s → ${result[no].at(-1)[1]}s`)
}

fs.writeFileSync('src/pages/lyric-timings.js', 'export const lyricTimings = ' + JSON.stringify(result, null, 2) + '\n')
console.log(report.join('\n'))
console.log('tracks timed:', Object.keys(result).length)
