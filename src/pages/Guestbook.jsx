import { useEffect, useRef, useState } from 'react'
import { StarIcon, PixelHeart } from '../components/Icons.jsx'
import './Guestbook.css'

// 留言暂存在浏览器本地（localStorage）。注意：只有本机可见，其他浏览者看不到。
// 云端建表工具恢复后，可把 load/save 换成云端 SDK 读写，其余 UI 无需改动。
const STORAGE_KEY = 'chaosifan-guestbook'
const MAX_LEN = 500
const NOTE_COLORS = ['pink', 'yellow', 'green', 'purple']

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (m) => m && typeof m.text === 'string' && typeof m.id === 'string'
    )
  } catch {
    return []
  }
}

function formatTime(ts) {
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function Guestbook() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [notice, setNotice] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    setMessages(loadMessages())
  }, [])

  const persist = (next) => {
    setMessages(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      setNotice('浏览器存储空间不足，留言可能不会被保存。')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) {
      setNotice('先写点什么再投递吧～')
      return
    }
    if (value.length > MAX_LEN) {
      setNotice(`留言最多 ${MAX_LEN} 字，写短一点点～`)
      return
    }
    const next = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: value,
        createdAt: Date.now(),
      },
      ...loadMessages(),
    ]
    persist(next)
    setText('')
    setNotice('投递成功！这条留言会显示在这面留言墙上。')
    requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = 0
    })
  }

  const handleDelete = (id) => {
    persist(loadMessages().filter((m) => m.id !== id))
    setNotice('已撕掉这张留言条。')
  }

  const handleClear = () => {
    if (!messages.length) return
    if (!window.confirm('确定清空这台设备上的全部留言吗？此操作不可撤销。')) return
    persist([])
    setNotice('留言墙已清空。')
  }

  const remaining = MAX_LEN - text.length

  return (
    <section className="guestbook-page">
      <div className="page-heading">
        <StarIcon className="page-heading-icon" />
        <h1>留言板 <span className="en">Guestbook</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="guestbook-layout">
        <div className="mailbox-side">
          <div className="retro-window mailbox-window">
            <div className="window-title-bar">
              <span>✉ 留言投递箱.exe</span>
              <span className="mailbox-dots">▢ ▢ ✕</span>
            </div>
            <form className="mailbox-body" onSubmit={handleSubmit}>
              <div className="mailbox-illustration" aria-hidden="true">
                <div className="mail-envelope">
                  <div className="mail-flap" />
                  <div className="mail-heart"><PixelHeart /></div>
                </div>
              </div>
              <label className="mailbox-label" htmlFor="guestbook-text">
                写下你想说的话：
              </label>
              <textarea
                id="guestbook-text"
                className="mailbox-textarea"
                value={text}
                onChange={(e) => { setText(e.target.value); setNotice('') }}
                placeholder="在这里留言……"
                maxLength={MAX_LEN}
                rows={5}
              />
              <div className="mailbox-meta">
                <span className={remaining < 50 ? 'count-low' : ''}>还能写 {remaining} 字</span>
                <button type="submit" className="retro-btn mail-send-btn">✦ 投递留言</button>
              </div>
              {notice && <p className="mailbox-notice" role="status">{notice}</p>}
            </form>
          </div>

          <div className="guestbook-tip">
            <span className="tip-mark">※</span>
            留言暂存在这台设备的浏览器里，换设备或清除浏览器数据后就会消失，其他浏览者也看不到。
          </div>
        </div>

        <div className="wall-side">
          <div className="wall-header">
            <div className="wall-title">♡ 留言墙 <span>({messages.length})</span></div>
            {messages.length > 0 && (
              <button type="button" className="wall-clear" onClick={handleClear}>清空本机留言</button>
            )}
          </div>
          <div className="message-wall" ref={listRef}>
            {messages.length === 0 ? (
              <div className="wall-empty">
                <div className="empty-icon">✉</div>
                <p>留言墙还空着</p>
                <span>成为第一个留下字迹的人吧～</span>
              </div>
            ) : (
              <div className="note-grid">
                {messages.map((m, i) => (
                  <article
                    key={m.id}
                    className={`sticky-note note-${NOTE_COLORS[i % NOTE_COLORS.length]}`}
                  >
                    <button
                      type="button"
                      className="note-remove"
                      onClick={() => handleDelete(m.id)}
                      aria-label="删除这条留言"
                      title="撕掉这张留言条"
                    >
                      ×
                    </button>
                    <div className="note-index">NO.{String(messages.length - i).padStart(2, '0')}</div>
                    <p className="note-text">{m.text}</p>
                    <time className="note-time">{formatTime(m.createdAt)}</time>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
