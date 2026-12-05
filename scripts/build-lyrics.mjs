import fs from 'fs'

const raw = JSON.parse(fs.readFileSync('scripts/lyrics-extracted.json', 'utf8'))
// 每个文档第一行是标题（曲名），去掉
const pick = name => (raw[name] || []).slice(1)

const mandarinLyrics = [
  '嗨，',
  '我的小孩，',
  '送你一个锦囊，',
  '里面装着伞，剑，糖，',
  '希望你在成长路上，',
  '可以放肆痛快玩一场，',
  '但也许在你的立场，',
  '伞，剑，糖，',
  '变成温柔的奉献，',
  '英雄主义的弦章，',
  '人人皆孤岛的复杂世界，',
  '吞并 拉拢 不懂 被毁灭，',
  '在名利场独自拨弄琴弦，',
  '一天又一天繁忙的生活，',
  '时间流过，',
  '玩伴变成无趣的他和我，',
  '不愿长大的小小少年，',
  '用温存赤诚勇莽前行，',
  "don't be afraid,",
  '时间不会说违心的假话，',
  '要去相信真诚的小孩会有掌声，',
  '也许改变了原有规划，',
  '也迎来尖锐雪花，',
  '但请不要害怕，',
  '如随风海浪无惧那谎话，',
  '小小少年 裂缝的 吉他，',
  '踩荆棘拥盛夏奔赴繁花，',
  '但愿去拥抱内心的小孩，',
  '时间也能为其留有无限可能，',
  '也许改变了原有归档，',
  '也许在你的小小畅想，',
  '梦与光在场，',
  '但愿去拥抱内心的小孩，',
  '时间也能为其留有未来无限可能，',
  '看冷漠主义横行，',
  "don't be afraid,",
  '爱你的人总会稳稳接住，',
  '爱做英雄爱逞强的你，',
  '让你做星星。',
]

const map = {
  // 经典童谣
  '01': pick('一只哈巴狗歌词(1).docx'),
  '02': pick('小星星歌词(1).docx'),
  '03': pick('找朋友歌词(2).docx'),
  '05': pick('王老先生有块地歌词(1).docx'),
  '07': pick('小老鼠上灯台歌词（7.14）.docx'),
  '08': pick('五指歌歌词.docx'),
  '09': pick('两只老虎歌词（7.14）.docx'),
  '10': pick('拔萝卜歌词（7.14）.docx'),
  '11': pick('摇摇船歌词.docx'),
  // 经典童谣变奏版
  '12': pick('五指歌爵士版歌词.docx'),
  '13': pick('一只哈巴狗（爵士版）歌词.docx'),
  '14': pick('拔萝卜（说唱版）歌词.docx'),
  '16': pick('摇摇船民谣版歌词.docx'),
  '17': pick('王老先生有块地（乡村版）歌词.docx'),
  '18': pick('粉刷匠（Funk版）歌词.docx'),
  '19': pick('两只老虎（R&B版）歌词.docx'),
  '21': pick('小兔子乖乖（独立音乐版）歌词.docx'),
  // 儿童律动操
  '22': pick('功夫小少年歌词.docx'),
  '24': pick('小恐龙来了歌词.docx'),
  '26': pick('全身抖一抖歌词.docx'),
  '28': pick('颜色操歌词.docx'),
  // 国语流行
  '31': mandarinLyrics,
}

const missing = Object.entries(map).filter(([, lines]) => !lines.length).map(([k]) => k)
if (missing.length) {
  console.error('EMPTY LYRICS for tracks:', missing.join(', '))
  process.exit(1)
}

fs.writeFileSync('src/pages/lyrics-data.js', 'export const lyricsMap = ' + JSON.stringify(map, null, 2) + '\n')
console.log('tracks with lyrics:', Object.keys(map).length)
console.log('lines per track:', Object.entries(map).map(([k, v]) => k + ':' + v.length).join(' '))
