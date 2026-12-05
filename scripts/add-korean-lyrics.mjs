import fs from 'fs'

// 《안녕 나의 20대》——你好，我的二十代
// 每行格式：韩文原文 \n 中文翻译（演唱行共 28 行，段落标记不占时间轴）
const lines = [
  '미안해\n对不起。',
  '번화한 길모퉁이, 나 홀로 서있네\n在繁华的街角，只有我独自站在那里。',
  '어깨의 짐이 내 맘을 망설이게 하네\n肩上的重担，让我的内心变得犹豫不决。',
  '짙은 안개 속에 미래의 길은 보이지 않고\n浓雾之中，看不清未来的道路。',
  '바쁘게 달려가, 사회의 규칙에 지쳐만 가네\n匆忙地向前奔跑，却渐渐厌倦了社会的规则。',
  '미안해, 작은 나\n对不起，曾经那个小小的我。',
  '결국 평범한 내가 되었어\n最终，我还是变成了一个平凡的大人。',
  '세상을 바꾸진 못했지만\n虽然没能改变这个世界，',
  '그래도 나는 조금 달라진 것 같아\n但我觉得，自己似乎还是有了一些改变。',
  '쓸모없는 어른도 너의 영웅이 될 수 있을까\n一个没什么用的大人，也能成为你的英雄吗？',
  '일기장 속에 적은 그 말, 미래의 나는 괜찮을까\n写在日记本里的那些话，未来的我，还会过得好吗？',
  '하지만 지금의 나, 너를 위한 작은 집을 지어줄 수 있어\n但是现在的我，已经能够为你建造一座小小的房子。',
  '그것만으로도 대단하지 않을까\n仅仅是这样，不也已经很了不起了吗？',
  '혼자를 즐기는 법을 배우고\n学着享受独处，',
  '가만히 나를 안으며, 너를 지켜줄게\n轻轻地拥抱自己，守护着你。',
  '우산으로 마음의 성을 쌓아, 부드럽게 꿈을 지키네\n用雨伞筑起心灵的城堡，温柔地守护着梦想。',
  '선함은 마치 사탕처럼 달콤하고 순수하게\n善良就像糖果一样，甜蜜而纯粹。',
  '온화하게 이 세상을 밝히는 작은 수호신\n像一位温柔的小小守护神，照亮这个世界。',
  '나는 여전히 미소 지으며 앞으로 가네\n我依然带着微笑，继续向前走。',
  '마음속 소중한 빛을 지키며\n守护着心中那份珍贵的光芒。',
  '따뜻한 선함이 모든 곳을 환히 비추네\n温暖的善意，将每一个角落照亮。',
  '가만히 지켜줄게, 부드럽고도 단단하게\n我会静静地守护着你，既温柔，又坚定。',
  '내 안의 존엄을 펼쳐 보여\n展现出我内心深处的尊严。',
  '선함은 마치 사탕처럼 달콤하고 깨끗하며\n善良就像糖果一样，甜蜜而纯净。',
  '미래는 내 손안에 펼쳐지네\n未来，正在我的手中徐徐展开。',
  '이 번화한 세상 속에서 사랑으로 나만의 하늘을 그려내리라\n在这繁华喧嚣的世界里，我要用爱描绘出属于自己的天空。',
  '아침이 올 때까지\n直到清晨到来。',
  '그 마음속 빛은 영원히 꺼지지 않으리\n那颗心中的光芒，永远都不会熄灭。',
]

// 语音识别只给出 4 段粗略区间（韩语被识别成音译，无法逐行匹配）
// 用这 4 段做锚点，段内按韩文字符长度加权细分
const segments = [
  { start: 12.84, end: 59.04, from: 0, to: 9 },
  { start: 64.67, end: 120.12, from: 9, to: 21 },
  { start: 132.86, end: 169.16, from: 21, to: 26 },
  { start: 183.53, end: 191.08, from: 26, to: 28 },
]

const timings = new Array(lines.length)
for (const { start, end, from, to } of segments) {
  const weights = lines.slice(from, to).map((line) => {
    const korean = String(line).split('\n')[0]
    return Math.max(1, korean.replace(/\s/g, '').length)
  })
  const total = weights.reduce((a, b) => a + b, 0)
  let t = start
  for (let i = from; i < to; i++) {
    const span = ((end - start) * weights[i - from]) / total
    timings[i] = [Math.round(t * 100) / 100, Math.round((t + span) * 100) / 100]
    t += span
  }
}

const patch = (file, name, key, value) => {
  const source = fs.readFileSync(file, 'utf8')
  const matched = source.match(/=\s*(\{[\s\S]*\})\s*$/)
  if (!matched) throw new Error(`bad data file: ${file}`)
  const data = JSON.parse(matched[1])
  data[key] = value
  fs.writeFileSync(file, `export const ${name} = ${JSON.stringify(data)}\n`)
  console.log(`${file} + ${key}: ${Array.isArray(value) ? value.length : '?'} entries`)
}

patch('src/pages/lyrics-data.js', 'lyricsMap', '30', lines)
patch('src/pages/lyric-timings.js', 'lyricTimings', '30', timings)

console.log('duration', 202.72)
console.log('first 5 timings', timings.slice(0, 5))
console.log('last 3 timings', timings.slice(-3))
