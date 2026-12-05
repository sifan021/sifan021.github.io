import { useEffect, useRef, useState } from 'react'
import { VideoIcon, StarIcon, PlayIcon } from '../components/Icons.jsx'
import './Video.css'

const series = [
  {
    no: '01',
    title: 'AI动画MV',
    en: 'AI Animation MV',
    cover: '/assets/video-2.png',
    videos: [
      { title: '粉刷匠', duration: '01:05', cover: '/assets/video-mv-fenshuajiang.jpg', source: '/videos/mv-fen-shua-jiang.mp4' },
      { title: '丢手绢', duration: '01:29', cover: '/assets/video-mv-diushoujuan.jpg', source: '/videos/mv-diushoujuan.mp4' },
      { title: '小毛驴', duration: '00:46', cover: '/assets/video-mv-xiaomaolv.jpg', source: '/videos/mv-xiaomaolv.mp4' },
    ],
  },
  {
    no: '02',
    title: '音乐微综艺',
    en: 'Music Variety Show',
    cover: '/assets/video-variety-melody-cover.jpg',
    videos: [
      { title: '书包与工牌的Melody 预告片', duration: '01:16', cover: '/assets/video-variety-melody-cover.jpg', source: '/videos/variety-melody-trailer.mp4' },
      { title: '书包与工牌的Melody 正片', duration: '10:08', cover: '/assets/video-variety-melody-cover.jpg', source: 'https://sifan021.github.io/videos/variety-melody-full.mp4' },
    ],
  },
  {
    no: '03',
    title: '抖音短视频',
    en: 'Douyin Short Videos',
    cover: '/assets/video-4.png',
    portrait: true,
    videos: [
      { title: '短视频 01', duration: '01:21', cover: '/assets/video-douyin-1.jpg', source: '/videos/douyin-1.mp4' },
      { title: '短视频 02', duration: '01:44', cover: '/assets/video-douyin-2.jpg', source: '/videos/douyin-2.mp4' },
      { title: '短视频 03', duration: '05:37', cover: '/assets/video-douyin-3.jpg', source: 'https://sifan021.github.io/videos/douyin-3.mp4' },
    ],
  },
  {
    no: '04',
    title: '混剪',
    en: 'Edit',
    cover: '/assets/video-edit-2.jpg',
    videos: [
      { title: '混剪 01', duration: '03:24', cover: '/assets/video-edit-1.jpg', source: '/videos/edit-1.mp4' },
      { title: '混剪 02', duration: '05:00', cover: '/assets/video-edit-2.jpg', source: '/videos/edit-2.mp4' },
      { title: '混剪 03', duration: '01:59', cover: '/assets/video-edit-3.jpg', source: '/videos/edit-3.mp4' },
      { title: '混剪 04', duration: '00:45', cover: '/assets/video-edit-4.jpg', source: '/videos/edit-4.mp4' },
      { title: '混剪 05', duration: '00:44', cover: '/assets/video-edit-5.jpg', source: '/videos/edit-5.mp4' },
    ],
  },
]

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function RealVideoModal({ video, onClose }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)

  const toggle = () => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      setPlaying(true)
      el.play().catch(() => setPlaying(false))
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  const seek = (event) => {
    const el = videoRef.current
    if (!el || !duration) return
    const time = (Number(event.target.value) / 100) * duration
    el.currentTime = time
    setCurrent(time)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-window video-modal ${video.portrait ? 'video-modal-portrait' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="window-title-bar">
          <span>正在播放：{video.title}</span>
          <button className="win-btn win-close" onClick={onClose} aria-label="关闭">×</button>
        </div>
        <div className="modal-body video-modal-body">
          <div className={`video-stage ${playing ? 'playing' : ''} ${video.portrait ? 'portrait' : ''}`}>
            <video
              ref={videoRef}
              className="real-video"
              src={video.source}
              poster={video.cover}
              playsInline
              preload="metadata"
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
              onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
            />
            {!playing && (
              <button className="stage-play" onClick={toggle} aria-label="播放">
                <PlayIcon />
              </button>
            )}
            {playing && <div className="stage-scanline" aria-hidden="true" />}
          </div>
          <div className="video-controls">
            <button className="control-btn" onClick={toggle} title={playing ? '暂停' : '播放'} aria-label={playing ? '暂停' : '播放'}>
              {playing ? '❚❚' : '▶'}
            </button>
            <span className="control-time">{formatTime(current)}</span>
            <input
              className="video-progress"
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={duration ? (current / duration) * 100 : 0}
              onChange={seek}
              aria-label="视频进度"
            />
            <span className="control-time">{video.duration}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function PlaceholderVideoModal({ video, onClose }) {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const total = 90
  const timer = useRef(null)

  useEffect(() => {
    if (playing) {
      timer.current = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            setPlaying(false)
            return 100
          }
          return p + 100 / total
        })
      }, 1000)
    }
    return () => clearInterval(timer.current)
  }, [playing])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-window video-modal ${video.portrait ? 'video-modal-portrait' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="window-title-bar">
          <span>正在播放：{video.title}</span>
          <button className="win-btn win-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>
        <div className="modal-body video-modal-body">
          <div className={`video-stage ${playing ? 'playing' : ''} ${video.portrait ? 'portrait' : ''}`}>
            <img src={video.cover} alt={video.title} />
            {!playing && (
              <button className="stage-play" onClick={() => setPlaying(true)} aria-label="播放">
                <PlayIcon />
              </button>
            )}
            {playing && <div className="stage-scanline" aria-hidden="true" />}
          </div>

          <div className="video-controls">
            <button className="control-btn" onClick={() => setPlaying((v) => !v)} title={playing ? '暂停' : '播放'}>
              {playing ? '❚❚' : '▶'}
            </button>
            <span className="control-time">{formatTime((progress / 100) * total)}</span>
            <input
              className="video-progress"
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="视频进度"
            />
            <span className="control-time">{video.duration}</span>
          </div>

          <p className="video-note">示例视频占位 · 可将真实视频文件替换到 public/assets 目录</p>
        </div>
      </div>
    </div>
  )
}

function VideoModal({ video, onClose }) {
  return video.source
    ? <RealVideoModal video={video} onClose={onClose} />
    : <PlaceholderVideoModal video={video} onClose={onClose} />
}

export default function Video() {
  const [active, setActive] = useState(null)

  return (
    <div className="video-page">
      <div className="film-decor" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>

      <div className="page-heading">
        <VideoIcon className="page-heading-icon" />
        <h1>视频作品<span className="en">/ Video Works</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="series-list">
        {series.map((group) => (
          <section className="series-row" key={group.no}>
            <div className="series-label">
              <h3>{group.title}</h3>
              <p className="series-en">{group.en}</p>
              <p className="series-count">{group.videos.length} 个视频</p>
              <span className="series-vhs" aria-hidden="true">📼</span>
            </div>

            <div className="series-videos">
              {group.videos.map((video) => (
                <button key={video.title} className={`video-card ${group.portrait ? 'portrait' : ''}`} onClick={() => setActive({ ...video, portrait: !!group.portrait })}>
                  <div className="video-cover">
                    <img src={video.cover} alt="" />
                    <span className="play-overlay"><PlayIcon /></span>
                    <span className="duration">{video.duration}</span>
                  </div>
                  <div className="video-info">
                    <h4>{video.title}</h4>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="camera-decor" aria-hidden="true">📷</div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </div>
  )
}
