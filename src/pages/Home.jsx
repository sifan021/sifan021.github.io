import { useNavigate } from 'react-router-dom'
import './Home.css'

const folders = [
  { label: '个人简介', color: '#ded8f0', icon: 'person', path: '/about' },
  { label: '视频作品', color: '#f7cdd6', icon: 'video', path: '/video' },
  { label: '音乐作品', color: '#f7e3a8', icon: 'music', path: '/music' },
  { label: '新媒体作品', color: '#cfe5c8', icon: 'broadcast', path: '/new-media' },
  { label: '个人项目', color: '#d9d2ec', icon: 'star', path: '/projects' },
]

function FolderGlyph({ type }) {
  if (type === 'person') {
    return (
      <g>
        <circle cx="40" cy="35" r="7" fill="#334e91" />
        <path d="M27 52 Q40 39 53 52" fill="#334e91" />
      </g>
    )
  }
  if (type === 'video') {
    return (
      <g>
        <rect x="27" y="33" width="26" height="18" rx="3" fill="none" stroke="#334e91" strokeWidth="3" />
        <path d="M36 37 L47 42 L36 47 Z" fill="#334e91" />
      </g>
    )
  }
  if (type === 'music') {
    return (
      <g fill="none" stroke="#334e91" strokeWidth="3.5" strokeLinecap="round">
        <path d="M36 50 V34 L50 31 V47" />
        <circle cx="32" cy="50" r="4" fill="#334e91" />
        <circle cx="46" cy="47" r="4" fill="#334e91" />
      </g>
    )
  }
  if (type === 'broadcast') {
    return (
      <g fill="none" stroke="#334e91" strokeWidth="3" strokeLinecap="round">
        <circle cx="40" cy="43" r="3" fill="#334e91" />
        <path d="M32 35 Q40 28 48 35" />
        <path d="M26 29 Q40 16 54 29" />
      </g>
    )
  }
  return (
    <path
      d="M40 29 L44 38 L54 39 L47 46 L49 55 L40 51 L31 55 L33 46 L26 39 L36 38 Z"
      fill="none"
      stroke="#334e91"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  )
}

function DesktopFolder({ folder, onClick }) {
  return (
    <button className="home-folder" onClick={onClick} title={`打开 ${folder.label}`}>
      <svg className="home-folder-svg" viewBox="0 0 80 72" aria-hidden="true">
        <path
          d="M5 13 Q5 9 9 9 H30 L36 16 H71 Q75 16 75 20 V60 Q75 64 71 64 H9 Q5 64 5 60 Z"
          fill={folder.color}
          stroke="#334e91"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M6 23 H74" stroke="#fffdf7" strokeWidth="2" opacity="0.85" />
        <rect x="20" y="26" width="40" height="34" rx="4" fill="#fffaf2" stroke="#334e91" strokeWidth="2.4" />
        <FolderGlyph type={folder.icon} />
      </svg>
      <span className="folder-label">{folder.label}</span>
    </button>
  )
}

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="home-page">
      <div className="home-scene" aria-hidden="true" />

      <div className="home-handwriting" aria-hidden="true">
        ChaoSifan's
        <br />
        Portfolio
      </div>

      <div className="home-computer">
        <img src="/assets/crt-home.png" alt="粉色复古 CRT 电脑" />
        <div className="screen-content">
          <div className="folder-row">
            {folders.slice(0, 3).map((folder) => (
              <DesktopFolder key={folder.label} folder={folder} onClick={() => navigate(folder.path)} />
            ))}
          </div>
          <div className="folder-row bottom">
            {folders.slice(3).map((folder) => (
              <DesktopFolder key={folder.label} folder={folder} onClick={() => navigate(folder.path)} />
            ))}
          </div>
        </div>
      </div>

      <div className="home-hint" aria-hidden="true">
        ✦ 点击文件夹打开作品 ✦
      </div>
    </div>
  )
}
