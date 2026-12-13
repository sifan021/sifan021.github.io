import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { StarIcon, PixelHeart } from '../components/Icons.jsx'
import './Guestbook.css'

// 留言存云端（Cloudflare D1 + Worker）。访客凭本机随机 visitorId 只能读自己的留言；
// 站长用密码登录后台可读全部。visitorId 与后台令牌只存浏览器，不写进代码。
const API_BASE = 'https://sifan-guestbook-api.chaojunsheng.workers.dev'
const VISITOR_KEY = 'chaosifan-visitor-id'
const TOKEN_KEY = 'chaosifan-admin-token'
const MAX_LEN = 500
const NOTE_COLORS = ['pink', 'yellow', 'green', 'purple']

function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = `v${crypto.randomUUID().replace(/-/g, '')}`
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch {
    return `v${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
  }
}

async function api(path, options = {}) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    })
  } catch {
    throw new Error('连接留言服务失败，请检查网络后重试。')
  }
  let data
  try {
    data = await res.json()
  } catch {
    throw new Error(`服务返回异常（${res.status}）。`)
  }
  if (!data.ok) throw new Error(data.error || '操作失败，请稍后重试。')
  return data
}

function formatTime(value) {
  if (!value) return ''
  const normalized = typeof value === 'number'
    ? value
    : new Date(value.replace(' ', 'T') + (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value) ? 'Z' : ''))
  const d = new Date(normalized)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function Guestbook() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const listRef = useRef(null)

  const [adminOpen, setAdminOpen] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [adminToken, setAdminToken] = useState('')
  const [adminMessages, setAdminMessages] = useState([])
  const [adminNotice, setAdminNotice] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)

  const loadMine = useCallback(async () => {
    try {
      const data = await api(`/api/messages?visitorId=${encodeURIComponent(getVisitorId())}`)
      setMessages(data.messages || [])
    } catch (e) {
      setNotice(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMine()
    try {
      const saved = sessionStorage.getItem(TOKEN_KEY)
      if (saved) setAdminToken(saved)
    } catch { /* ignore */ }
  }, [loadMine])

  const handleSubmit = async (e) => {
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
    setSending(true)
    try {
      await api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ visitorId: getVisitorId(), content: value }),
      })
      setText('')
      await loadMine()
      setNotice('投递成功！这条留言已存到云端，只有你自己能看到，站长会在后台读到。')
      requestAnimationFrame(() => {
        if (listRef.current) listRef.current.scrollTop = 0
      })
    } catch (e) {
      setNotice(e.message)
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api(`/api/messages/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ visitorId: getVisitorId() }),
      })
      await loadMine()
      setNotice('已撕掉这张留言条。')
    } catch (e) {
      setNotice(e.message)
    }
  }

  const handleClear = async () => {
    if (!messages.length) return
    if (!window.confirm('确定删除你在这台设备上投递的全部留言吗？此操作不可撤销。')) return
    try {
      for (const m of messages) {
        await api(`/api/messages/${m.id}`, {
          method: 'DELETE',
          body: JSON.stringify({ visitorId: getVisitorId() }),
        })
      }
      await loadMine()
      setNotice('你的留言已全部删除。')
    } catch (e) {
      setNotice(e.message)
    }
  }

  const loadAdminMessages = async (token) => {
    setAdminLoading(true)
    try {
      const data = await api('/api/admin/messages', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setAdminMessages(data.messages || [])
      setAdminNotice('')
    } catch (e) {
      setAdminNotice(e.message)
      if (/过期|登录/.test(e.message)) {
        setAdminToken('')
        try { sessionStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
      }
    } finally {
      setAdminLoading(false)
    }
  }

  const handleAdminLogin = async (e) => {
    e.preventDefault()
    if (!adminPassword.trim()) {
      setAdminNotice('请输入密码。')
      return
    }
    setAdminLoading(true)
    try {
      const data = await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password: adminPassword.trim() }),
      })
      setAdminToken(data.token)
      setAdminPassword('')
      try { sessionStorage.setItem(TOKEN_KEY, data.token) } catch { /* ignore */ }
      await loadAdminMessages(data.token)
    } catch (e) {
      setAdminNotice(e.message)
    } finally {
      setAdminLoading(false)
    }
  }

  const handleAdminDelete = async (id) => {
    try {
      await api(`/api/admin/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      await loadAdminMessages(adminToken)
      setAdminNotice('已删除该留言。')
    } catch (e) {
      setAdminNotice(e.message)
    }
  }

  const handleAdminLogout = () => {
    setAdminToken('')
    setAdminMessages([])
    setAdminNotice('')
    try { sessionStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
  }

  useEffect(() => {
    if (adminOpen && adminToken && !adminMessages.length) loadAdminMessages(adminToken)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminOpen])

  const remaining = MAX_LEN - text.length

  return (
    <section className="guestbook-page">
      <div className="page-heading">
        <StarIcon className="page-heading-icon" />
        <h1>留言板 <span className="en">Guestbook</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="chalk-welcome" aria-label="给浏览者的话">
        <div className="chalk-welcome-board">
          <div className="chalk-tray" aria-hidden="true">
            <span className="chalk-stick chalk-white" />
            <span className="chalk-stick chalk-pink" />
          </div>
          <p className="chalk-welcome-text">
            老师您好，非常感谢您浏览我的个人作品集主页。我希望您能为我提一些建议，在投递这份简历时，我一定非常渴望加入您的团队。我也希望我能持续进步到胜任这个职位，为公司贡献力量，也完成我自我的累积。
          </p>
          <div className="chalk-welcome-sign">— 晁思凡</div>
        </div>
      </div>

      <div className="guestbook-layout">
        <div className="mailbox-side">
          <div className="retro-window mailbox-window">
            <div className="window-title-bar">
              <span>✉ 留言投递箱.exe</span>
              <span className="mailbox-dots">▢ ▢ ✕</span>
            </div>
            <form className="mailbox-body" onSubmit={handleSubmit}>
              <div className="chalk-board chalk-board-input">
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
                  placeholder="在这里用粉笔写下留言……"
                  maxLength={MAX_LEN}
                  rows={5}
                />
                <div className="mailbox-meta">
                  <span className={remaining < 50 ? 'count-low' : ''}>还能写 {remaining} 字</span>
                  <button type="submit" className="retro-btn mail-send-btn" disabled={sending}>
                    {sending ? '投递中…' : '✦ 投递留言'}
                  </button>
                </div>
              </div>
              {notice && <p className="mailbox-notice" role="status">{notice}</p>}
            </form>
          </div>

          <div className="guestbook-tip">
            <span className="tip-mark">※</span>
            留言保存在云端，只有你自己能看到自己写的内容；访客之间互相看不到。清除浏览器数据后会换一个新的访客身份。
          </div>
          <button type="button" className="admin-entry" onClick={() => setAdminOpen(true)}>
            ♡ 站长后台
          </button>
        </div>

        <div className="wall-side">
          <div className="wall-header">
            <div className="wall-title">✎ 我的留言 <span>({messages.length})</span></div>
            {messages.length > 0 && (
              <button type="button" className="wall-clear" onClick={handleClear}>擦掉我的字迹</button>
            )}
          </div>
          <div className="chalk-board message-wall" ref={listRef}>
            {loading ? (
              <div className="wall-empty"><p>正在读取留言…</p></div>
            ) : messages.length === 0 ? (
              <div className="wall-empty">
                <div className="empty-icon">✉</div>
                <p>这里还空着</p>
                <span>写下第一条留言吧～只有你能看到</span>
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
                    <p className="note-text">{m.content}</p>
                    <time className="note-time">{formatTime(m.createdAt)}</time>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {adminOpen && createPortal(
        <div className="admin-overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setAdminOpen(false) }}>
          <div className="admin-panel" role="dialog" aria-modal="true" aria-label="站长后台">
            <div className="window-title-bar">
              <span>🔒 站长后台.exe</span>
              <button type="button" className="win-btn" aria-label="关闭" onClick={() => setAdminOpen(false)}>×</button>
            </div>
            {!adminToken ? (
              <form className="admin-body" onSubmit={handleAdminLogin}>
                <p className="admin-hint">输入管理密码查看全部访客留言。</p>
                <input
                  className="admin-input"
                  type="password"
                  value={adminPassword}
                  onChange={(e) => { setAdminPassword(e.target.value); setAdminNotice('') }}
                  placeholder="管理密码"
                  aria-label="管理密码"
                />
                <button type="submit" className="retro-btn admin-login-btn" disabled={adminLoading}>
                  {adminLoading ? '验证中…' : '进入后台'}
                </button>
              </form>
            ) : (
              <div className="admin-body">
                <div className="admin-list-header">
                  <span>全部留言 ({adminMessages.length})</span>
                  <button type="button" className="admin-logout" onClick={handleAdminLogout}>退出登录</button>
                </div>
                <div className="admin-list">
                  {adminLoading ? (
                    <p className="admin-hint">读取中…</p>
                  ) : adminMessages.length === 0 ? (
                    <p className="admin-hint">暂时还没有留言。</p>
                  ) : adminMessages.map((m) => (
                    <div className="admin-row" key={m.id}>
                      <div className="admin-row-text">{m.content}</div>
                      <div className="admin-row-meta">{formatTime(m.createdAt)} · ID {m.id}</div>
                      <button type="button" className="admin-del" onClick={() => handleAdminDelete(m.id)}>删除</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {adminNotice && <p className="admin-notice" role="status">{adminNotice}</p>}
          </div>
        </div>,
        document.body
      )}
    </section>
  )
}
