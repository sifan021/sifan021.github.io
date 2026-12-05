import { useEffect, useRef, useState } from 'react'
import { MusicIcon, StarIcon } from '../components/Icons.jsx'
import { lyricsMap } from './lyrics-data.js'
import { lyricTimings } from './lyric-timings.js'
import './Music.css'

// cover: null 表示封面空位，用户自制封面后填入图片路径即可（如 '/assets/cover-nursery.png'）
// lyrics: null 表示该曲目歌词待补充；有歌词的曲目填入字符串数组即可逐行滚动
const series = [
  {
    name: '经典童谣',
    tag: 'AI',
    color: '#d97883',
    cover: '/assets/cover-nursery.jpg',
    tracks: [
      { name: '一只哈巴狗', src: '/audio/track-01.mp3', lyrics: null },
      { name: '一闪一闪小星星', src: '/audio/track-02.mp3', lyrics: null },
      { name: '找朋友', src: '/audio/track-03.mp3', lyrics: null },
      { name: '排排坐', src: '/audio/track-04.mp3', lyrics: null },
      {
        name: '王老先生有块地',
        src: '/audio/track-05.mp3',
        lyrics: [
          '王老先生有块地',
          '地里种了好多菜',
          '红萝卜呀绿青菜',
          '还有圆圆的土豆',
          '每天清早去浇水',
          '看着它们慢慢长大',
        ],
      },
      { name: '粉刷匠', src: '/audio/track-06.mp3', lyrics: null },
      { name: '小老鼠上灯台', src: '/audio/track-07.mp3', lyrics: null },
      { name: '五指歌', src: '/audio/track-08.mp3', lyrics: null },
      { name: '两只老虎', src: '/audio/track-09.mp3', lyrics: null },
      { name: '拔萝卜', src: '/audio/track-10.mp3', lyrics: null },
      { name: '摇摇船', src: '/audio/track-11.mp3', lyrics: null },
    ],
  },
  {
    name: '经典童谣变奏版',
    tag: 'AI',
    color: '#9b8ec4',
    cover: '/assets/cover-nursery-remix.jpg',
    tracks: [
      { name: '五指歌爵士版', src: '/audio/track-12.mp3', lyrics: null },
      { name: '一只哈巴狗爵士版', src: '/audio/track-13.mp3', lyrics: null },
      { name: '拔萝卜说唱版', src: '/audio/track-14.mp3', lyrics: null },
      { name: '小老鼠上灯台Funk版', src: '/audio/track-15.mp3', lyrics: null },
      { name: '摇摇船民谣版', src: '/audio/track-16.mp3', lyrics: null },
      { name: '王老先生有块地乡村版', src: '/audio/track-17.mp3', lyrics: null },
      { name: '粉刷匠Funk版', src: '/audio/track-18.mp3', lyrics: null },
      { name: '两只老虎R&B版', src: '/audio/track-19.mp3', lyrics: null },
      { name: '生日快乐说嗨嗨', src: '/audio/track-20.mp3', lyrics: null },
      { name: '小兔子乖乖（独立音乐版）', src: '/audio/track-21.mp3', lyrics: null },
    ],
  },
  {
    name: '儿童律动操',
    tag: 'AI',
    color: '#7fa3c9',
    cover: '/assets/cover-kids-gym.jpg',
    tracks: [
      { name: '功夫小少年', src: '/audio/track-22.mp3', lyrics: null },
      { name: '手指变变操', src: '/audio/track-23.mp3', lyrics: null },
      { name: '小恐龙来了', src: '/audio/track-24.mp3', lyrics: null },
      { name: '清晨提神操', src: '/audio/track-25.mp3', lyrics: null },
      { name: '全身抖一抖', src: '/audio/track-26.mp3', lyrics: null },
      { name: '童趣律动操', src: '/audio/track-27.mp3', lyrics: null },
      { name: '颜色操', src: '/audio/track-28.mp3', lyrics: null },
      { name: '表情来做操', src: '/audio/track-29.mp3', lyrics: null },
    ],
  },
  {
    name: '韩语抒情',
    tag: 'AI',
    color: '#c98ca5',
    cover: '/assets/cover-korean.jpg',
    tracks: [
      { name: '안녕 나의 20대', src: '/audio/track-30.mp3', lyrics: null },
    ],
  },
  {
    name: '国语流行',
    tag: '传统制作',
    color: '#d6a96b',
    cover: '/assets/cover-mandarin.jpg',
    tracks: [
      { name: '伞剑糖', src: '/audio/track-31.mp3', lyrics: null },
    ],
  },
]

// 按曲目编号注入歌词（lyrics-data.js 中已有的覆盖，没提供的维持 null 显示「歌词待补充」）
series.forEach((group) => {
  group.tracks.forEach((track) => {
    const no = track.src.match(/track-(\d+)\.mp3/)?.[1]
    if (no && lyricsMap[no]) track.lyrics = lyricsMap[no]
  })
})

const PRODUCER = '晁思凡'

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Music() {
  const audioRef = useRef(null)
  const lyricBoxRef = useRef(null)
  const lineRefs = useRef([])

  const [seriesIndex, setSeriesIndex] = useState(0)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(8)

  const currentSeries = series[seriesIndex]
  const currentTrack = currentSeries.tracks[trackIndex]
  const lyrics = currentTrack.lyrics || [`♪ ${currentTrack.name}`, '歌词待补充']
  const trackNo = currentTrack.src.match(/track-(\d+)\.mp3/)?.[1]
  const timings = lyricTimings[trackNo]

  // 用真实时间轴定位当前行：取“最后一个已经开始的句子”，
  // 这样两句之间的空隙（前奏、间奏、尾奏）会保持上一句，而不会误判成最后一句。
  const activeLyric = (() => {
    if (!timings?.length) {
      return Math.min(lyrics.length - 1, Math.max(0, Math.floor((currentTime / (duration || 1)) * lyrics.length)))
    }
    let index = 0
    for (let i = 0; i < timings.length; i += 1) {
      if (timings[i][0] <= currentTime + 0.05) index = i
      else break
    }
    return Math.min(index, lyrics.length - 1)
  })()

  const lyricStart = (index) => {
    if (timings?.[index]) return timings[index][0]
    return (index / lyrics.length) * duration
  }

  useEffect(() => {
    const box = lyricBoxRef.current
    const line = lineRefs.current[activeLyric]
    if (!box || !line) return
    const boxRect = box.getBoundingClientRect()
    const lineRect = line.getBoundingClientRect()
    const target = box.scrollTop + (lineRect.top - boxRect.top) - box.clientHeight / 2 + lineRect.height / 2
    box.scrollTo({
      top: Math.max(0, Math.min(target, box.scrollHeight - box.clientHeight)),
      behavior: 'smooth',
    })
  }, [activeLyric, currentTrack.name])

  const playTrack = (sIndex, tIndex) => {
    const audio = audioRef.current
    setSeriesIndex(sIndex)
    setTrackIndex(tIndex)
    setCurrentTime(0)
    if (!audio) return
    audio.src = series[sIndex].tracks[tIndex].src
    audio.load()
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
  }

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    }
  }

  const changeTrack = (delta) => {
    const len = currentSeries.tracks.length
    playTrack(seriesIndex, (trackIndex + delta + len) % len)
  }

  const seek = (event) => {
    const value = Number(event.target.value)
    if (audioRef.current) audioRef.current.currentTime = value
    setCurrentTime(value)
  }

  return (
    <div className="music-page">
      <div className="page-heading">
        <MusicIcon className="page-heading-icon" />
        <h1>音乐作品<span className="en">/ Music Works</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="music-layout">
        <section className="player-side">
          <div className="vinyl-wrap">
            <div className={`vinyl ${isPlaying ? 'spinning' : ''}`}>
              <div className="vinyl-grooves" />
              <div className="vinyl-center" />
            </div>
            <div className="album-art">
              {currentSeries.cover
                ? <img src={currentSeries.cover} alt={`${currentSeries.name}封面`} />
                : <span className="cover-empty">封面<br /><small>COVER</small></span>}
            </div>
            <StarIcon className="vinyl-star" color="#f6d979" />
          </div>

          <div className="track-name">{currentTrack.name}</div>
          <div className="track-project">{currentSeries.name} · {currentSeries.tag} · {currentSeries.tracks.length} 首</div>
          <div className="track-producer">制作人：{PRODUCER}</div>

          <div className="player-controls">
            <button className="player-btn" onClick={() => changeTrack(-1)} title="上一首" aria-label="上一首">
              ⏮
            </button>
            <button className="player-btn main" onClick={togglePlay} title={isPlaying ? '暂停' : '播放'} aria-label={isPlaying ? '暂停' : '播放'}>
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <button className="player-btn" onClick={() => changeTrack(1)} title="下一首" aria-label="下一首">
              ⏭
            </button>
          </div>

          <div className="now-lyric" title="当前字幕">♫ {lyrics[activeLyric]?.split('\n')[0]}</div>

          <div className="player-progress-row">
            <span className="player-time">{formatTime(currentTime)}</span>
            <input
              className="player-progress"
              type="range"
              min="0"
              max={duration || 8}
              step="0.1"
              value={currentTime}
              onChange={seek}
              aria-label="播放进度"
            />
            <span className="player-time">{formatTime(duration)}</span>
          </div>

          <div className={`waveform ${isPlaying ? 'active' : ''}`} aria-hidden="true">
            {Array.from({ length: 22 }).map((_, i) => (
              <span key={i} style={{ animationDelay: `${(i % 7) * 0.12}s` }} />
            ))}
          </div>
          <div className="tape-decor" aria-hidden="true">📼</div>
        </section>

        <section className="lyrics-side retro-window">
          <div className="window-title-bar">
            <span>正在播放：{currentTrack.name}</span>
            <div className="title-bar-buttons">
              <button
                className="win-btn"
                title="从头播放"
                aria-label="从头播放"
                onClick={() => {
                  if (audioRef.current) audioRef.current.currentTime = 0
                  setCurrentTime(0)
                }}
              >
                Re
              </button>
              <button className="win-btn" title="最小化" aria-label="最小化">−</button>
              <button className="win-btn win-close" title="关闭" aria-label="关闭">×</button>
            </div>
          </div>

          <div className="lyrics-current">♫ {lyrics[activeLyric]?.split('\n')[0]}</div>

          <div className="lyrics-box" ref={lyricBoxRef}>
            <div className="lyrics-padding" />
            {lyrics.map((line, index) => (
              <p
                key={`${currentTrack.name}-${line}-${index}`}
                ref={(el) => (lineRefs.current[index] = el)}
                className={`lyric-line ${index === activeLyric ? 'active' : ''}`}
                onClick={() => {
                  const time = lyricStart(index)
                  if (audioRef.current) audioRef.current.currentTime = time
                  setCurrentTime(time)
                }}
              >
                {String(line).includes('\n') ? (
                  <>
                    {String(line).split('\n')[0]}
                    <span className="lyric-translation">{String(line).split('\n')[1]}</span>
                  </>
                ) : (
                  line
                )}
              </p>
            ))}
            <div className="lyrics-padding" />
          </div>

          <div className="lyrics-footer">
            <span>♪ 点击歌词可跳转</span>
            <span className="volume-bars" aria-hidden="true">▁▃▅▇▅▃▁</span>
          </div>
        </section>
      </div>

      <section className="album-shelf">
        <div className="shelf-header">
          <span className="shelf-title">专辑盒 / Album Cases</span>
          <span className="shelf-hint">♪ 点击专辑播放该专辑的歌</span>
        </div>
        <div className="case-row">
          {series.map((item, index) => (
            <button
              key={item.name}
              className={`album-case ${index === seriesIndex ? 'active' : ''} ${index === seriesIndex && isPlaying ? 'playing' : ''}`}
              style={{ '--case-color': item.color }}
              onClick={() => playTrack(index, 0)}
              aria-label={`播放${item.name}`}
            >
              <span className="case-spine">{String(index + 1).padStart(2, '0')}</span>
              <span className="case-lid">
                <span className="case-cover">
                  {item.cover
                    ? <img src={item.cover} alt="" />
                    : <span className="cover-empty">封面<br /><small>COVER</small></span>}
                  <span className="case-tint" />
                </span>
                <span className="case-label">
                  <span className="case-name">{item.name}</span>
                  <span className="case-meta">{item.tag} · {item.tracks.length} 首</span>
                </span>
              </span>
              <span className="case-play">▶</span>
            </button>
          ))}
        </div>
      </section>

      <section className="track-shelf">
        <div className="track-shelf-header">
          <span className="track-shelf-title">当前专辑：{currentSeries.name}</span>
          <span className="track-shelf-meta">{currentSeries.tracks.length} 首 · 点击歌曲播放</span>
        </div>
        <div className="track-grid">
          {currentSeries.tracks.map((item, index) => (
            <button
              key={`${currentSeries.name}-${item.name}`}
              className={`track-item ${index === trackIndex ? 'active' : ''}`}
              onClick={() => playTrack(seriesIndex, index)}
              aria-label={`播放${item.name}`}
            >
              <span className="track-num">{String(index + 1).padStart(2, '0')}</span>
              <span className="track-info">
                <span className="track-title">{item.name}</span>
                <span className="track-producer">制作人：{PRODUCER}</span>
              </span>
              <span className="track-play">▶</span>
            </button>
          ))}
        </div>
      </section>

      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 8)}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  )
}
