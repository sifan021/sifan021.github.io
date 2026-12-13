import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { StarIcon } from '../components/Icons.jsx'
import './Guestbook.css'

// 留言存云端（Cloudflare D1 + Worker）。访客凭本机随机 visitorId 只能投递自己的留言；
// 站长用密码登录后台可读全部。visitorId 与后台令牌只存浏览器，不写进代码。
const API_BASE = 'https://sifan-guestbook-api.chaojunsheng.workers.dev'
const VISITOR_KEY = 'chaosifan-visitor-id'
const TOKEN_KEY = 'chaosifan-admin-token'
const MAX_LEN = 500

const WELCOME_TEXT = '老师您好，非常感谢您浏览我的个人作品集主页。我希望您能为我提一些建议，在投递这份简历时，我一定非常渴望加入您的团队。我也希望我能持续进步到胜任这个职位，为公司贡献力量，也完成我自我的累积。'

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

// 打字机音效：用 Web Audio 合成短促机械敲击声，无外部音频文件。
function useTypeSound() {
  const ctxRef = useRef(null)
  const lastRef = useRef(0)
  return useCallback((forced = false) => {
    try {
      const now = performance.now()
      if (!forced && now - lastRef.current < 28) return // 节流，避免连按爆音
      lastRef.current = now
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      if (!ctxRef.current) ctxRef.current = new AudioCtx()
      const ctx = ctxRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const t = ctx.currentTime
      // 敲击主体：短促方波 + 快速衰减
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(150 + Math.random() * 70, t)
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.045)
      gain.gain.setValueAtTime(0.16, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.055)
      // 一点"咔哒"高频噪声，更像机械键
      const noise = ctx.createBufferSource()
      const buf = ctx.createBuffer(1, 400, ctx.sampleRate)
      const ch = buf.getChannelData(0)
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length)
      noise.buffer = buf
      const ng = ctx.createGain()
      ng.gain.setValueAtTime(0.05, t)
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.03)
      noise.connect(ng)
      ng.connect(ctx.destination)
      noise.start(t)
    } catch {
      // 不支持音频时静默降级
    }
  }, [])
}

export default function Guestbook() {
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const [sending, setSending] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  const [adminOpen, setAdminOpen] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')
  const [adminToken, setAdminToken] = useState('')
  const [adminMessages, setAdminMessages] = useState([])
  const [adminNotice, setAdminNotice] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)

  const playKey = useTypeSound()
  const paperRef = useRef(null)
  const sheetRef = useRef(null)
  const feedTimerRef = useRef(null)

  useEffect(() => {
    getVisitorId() // 进入页面即生成访客标识
    try {
      const saved = sessionStorage.getItem(TOKEN_KEY)
      if (saved) setAdminToken(saved)
    } catch { /* ignore */ }
  }, [])

  const typeSound = useCallback(() => {
    if (soundOn) playKey()
  }, [soundOn, playKey])

  const handleChange = (e) => {
    setText(e.target.value)
    setNotice('')
    typeSound()
    // 纸张轻微上移一下，模拟打字机卷纸
    const sheet = sheetRef.current
    if (sheet) {
      sheet.classList.remove('paper-feed')
      void sheet.offsetWidth
      sheet.classList.add('paper-feed')
    }
    if (feedTimerRef.current) clearTimeout(feedTimerRef.current)
    feedTimerRef.current = setTimeout(() => {
      if (sheet) sheet.classList.remove('paper-feed')
    }, 180)
    // 内容自动滚到底部，模拟卷纸上移
    requestAnimationFrame(() => {
      if (paperRef.current) paperRef.current.scrollTop = paperRef.current.scrollHeight
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) {
      setNotice('先在打字机上敲点什么再投递吧～')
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
      playKey(true)
      setText('')
      setNotice('✉ 投递成功！这张纸条已送到站长的信箱，只有你能看到自己写过的内容。')
    } catch (e) {
      setNotice(e.message)
    } finally {
      setSending(false)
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
    if (adminOpen && adminToken) loadAdminMessages(adminToken)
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

      <div className="typewriter-stage">
        <div className="typewriter-machine">
          {/* 卷出来的纸条 */}
          <div className="paper-sheet" ref={sheetRef}>
            <div className="paper-top-line">
              <span>to my dear visitor , 2026</span>
              <span>sifan's portfolio</span>
            </div>
            <p className="paper-welcome">{WELCOME_TEXT}</p>
            <div className="paper-divider" aria-hidden="true" />
            <div className="paper-write-area" ref={paperRef}>
              <form onSubmit={handleSubmit} className="paper-form">
                <label className="paper-label" htmlFor="guestbook-text">your message :</label>
                <textarea
                  id="guestbook-text"
                  className="paper-textarea"
                  value={text}
                  onChange={handleChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Backspace' || e.key.length === 1) typeSound()
                  }}
                  placeholder="在这里敲下你的留言……"
                  maxLength={MAX_LEN}
                  rows={5}
                  spellCheck={false}
                />
                <div className="paper-caret" aria-hidden="true" />
                <div className="paper-meta">
                  <span className="paper-count">{remaining} chars left</span>
                  <button
                    type="button"
                    className="sound-toggle"
                    onClick={() => setSoundOn((s) => !s)}
                    aria-label={soundOn ? '关闭打字音效' : '开启打字音效'}
                    title={soundOn ? '关闭打字音效' : '开启打字音效'}
                  >
                    {soundOn ? '♪ 音效开' : '♪ 音效关'}
                  </button>
                  <button type="submit" className="type-submit" disabled={sending}>
                    {sending ? '提交中…' : '↵ 给予建议'}
                  </button>
                </div>
              </form>
            </div>
            <div className="paper-bottom-line" aria-hidden="true">— the end —</div>
          </div>

          {/* 打字机机身 */}
          <div className="typewriter-body" aria-hidden="true">
            <div className="typewriter-platen">
              <span className="platen-knob left" />
              <span className="platen-bar" />
              <span className="platen-knob right" />
            </div>
            <div className="typewriter-panel">
              <div className="typewriter-brand">SIFAN</div>
              <div className="typewriter-badge">typewriter · 2026</div>
            </div>
            <div className="typewriter-keys">
              {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((k, i) => (
                <span className="type-key" key={i}>{k}</span>
              ))}
            </div>
            <div className="typewriter-spacebar" />
          </div>
        </div>

        <div className="typewriter-side">
          <p className="typewriter-caption">
            ✎ 敲下想说的话，纸条会从打字机里缓缓卷出，并附上机械键盘的哒哒声。
          </p>
          {notice && <p className="typewriter-notice" role="status">{notice}</p>}
          <div className="guestbook-tip">
            <span className="tip-mark">※</span>
            留言保存在云端，访客之间互相看不到彼此写的内容；只有你自己能读回自己的字迹，站长可在后台查看全部。
          </div>
          <button type="button" className="admin-entry" onClick={() => setAdminOpen(true)}>
            ♡ 站长后台
          </button>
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
