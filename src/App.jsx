import { useEffect, useRef, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import TitleBar from './components/TitleBar.jsx'
import NavBar from './components/NavBar.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Video from './pages/Video.jsx'
import Music from './pages/Music.jsx'
import NewMedia from './pages/NewMedia.jsx'
import PersonalProjects from './pages/PersonalProjects.jsx'
import Guestbook from './pages/Guestbook.jsx'

export default function App() {
  const location = useLocation()
  const [minimized, setMinimized] = useState(false)
  const [closed, setClosed] = useState(false)

  // About 含 3 个 WebGL 画布，初始化很重：首次进入时挂载，之后常驻、切页只隐藏，
  // 避免每次重建图形上下文/编译着色器；首页加载也不被它拖慢。
  const isAbout = location.pathname === '/about'
  const [aboutMounted, setAboutMounted] = useState(isAbout)
  if (isAbout && !aboutMounted) setAboutMounted(true)
  const aboutWrapRef = useRef(null)

  useEffect(() => {
    if (!isAbout || !aboutWrapRef.current) return
    const el = aboutWrapRef.current
    el.classList.remove('reopen')
    void el.offsetWidth
    el.classList.add('reopen')
  }, [isAbout, aboutMounted])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.()
    } else {
      document.documentElement.requestFullscreen?.()
    }
  }

  if (closed) {
    return (
      <div className="desktop-shell">
        <TitleBar onMinimize={() => {}} onMaximize={toggleFullscreen} onClose={() => setClosed(false)} />
        <div className="window-state-screen">
          <div className="retro-window state-window">
            <div className="window-title-bar">
              <span>系统提示</span>
              <button className="win-btn" onClick={() => setClosed(false)} aria-label="重新打开">
                ×
              </button>
            </div>
            <div className="state-window-body">
              <div className="state-emoji">♡</div>
              <h2>窗口已关闭</h2>
              <p>作品集暂时收起来了，随时可以再打开。</p>
              <button className="retro-btn" onClick={() => setClosed(false)}>
                ▶ 重新打开 Portfolio.exe
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="desktop-shell">
      <TitleBar
        onMinimize={() => setMinimized((v) => !v)}
        onMaximize={toggleFullscreen}
        onClose={() => setClosed(true)}
      />
      <NavBar />
      <main className="page-area" key={location.pathname} hidden={minimized || isAbout}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/video" element={<Video />} />
          <Route path="/music" element={<Music />} />
          <Route path="/new-media" element={<NewMedia />} />
          <Route path="/projects" element={<PersonalProjects />} />
          <Route path="/guestbook" element={<Guestbook />} />
        </Routes>
      </main>
      {aboutMounted && (
        <div ref={aboutWrapRef} className="about-persist" hidden={minimized || !isAbout}>
          <About />
        </div>
      )}
      {minimized && (
        <div className="window-state-screen">
          <button className="retro-btn" onClick={() => setMinimized(false)}>
            ▶ 恢复窗口
          </button>
        </div>
      )}
    </div>
  )
}
