// 留言板 API：匿名按 visitorId 读写自己的留言；管理员用密码登录查看/删除全部。
// 数据存 Cloudflare D1，鉴权密钥与管理员密码通过 wrangler secret 注入，不写死在代码里。

const ALLOWED_ORIGINS = [
  'https://sifan021.github.io',
  'https://chao-sifan-portfolio.pages.dev',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
]

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 天
const MAX_PER_HOUR = 20 // 每个访客每小时最多 20 条
const MAX_LEN = 500

function json(body, status = 200, origin = null) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  }
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Vary'] = 'Origin'
  }
  return new Response(JSON.stringify(body), { status, headers })
}

function preflight(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Vary'] = 'Origin'
  }
  return new Response(null, { status: 204, headers })
}

function b64urlEncode(bytes) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(str) {
  const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : ''
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function signToken(secret) {
  const payload = b64urlEncode(
    new TextEncoder().encode(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS, role: 'admin' }))
  )
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  )
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)))
  return `${payload}.${b64urlEncode(sig)}`
}

async function verifyToken(token, secret) {
  try {
    const [payload, sigPart] = token.split('.')
    if (!payload || !sigPart) return false
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']
    )
    const ok = await crypto.subtle.verify(
      'HMAC', key, b64urlDecode(sigPart), new TextEncoder().encode(payload)
    )
    if (!ok) return false
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(payload)))
    return data.role === 'admin' && typeof data.exp === 'number' && data.exp > Date.now()
  } catch {
    return false
  }
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

function rowToMessage(row) {
  return { id: row.id, content: row.content, createdAt: row.created_at }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (request.method === 'OPTIONS') return preflight(origin)

    const url = new URL(request.url)
    const path = url.pathname
    const method = request.method

    // 管理员登录
    if (path === '/api/admin/login' && method === 'POST') {
      let password = ''
      try { password = (await request.json()).password || '' } catch { /* ignore */ }
      if (!env.ADMIN_PASSWORD || !safeEqual(password, env.ADMIN_PASSWORD)) {
        return json({ ok: false, error: '密码错误' }, 401, origin)
      }
      if (!env.TOKEN_SECRET) return json({ ok: false, error: '服务未配置' }, 500, origin)
      return json({ ok: true, token: await signToken(env.TOKEN_SECRET) }, 200, origin)
    }

    // 管理员：全部留言 / 删除任意留言
    if (path.startsWith('/api/admin/')) {
      const auth = request.headers.get('Authorization') || ''
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
      if (!env.TOKEN_SECRET || !(await verifyToken(token, env.TOKEN_SECRET))) {
        return json({ ok: false, error: '登录已过期，请重新登录' }, 401, origin)
      }
      if (path === '/api/admin/messages' && method === 'GET') {
        const { results } = await env.DB.prepare(
          'SELECT id, content, created_at FROM messages ORDER BY id DESC LIMIT 500'
        ).all()
        return json({ ok: true, messages: (results || []).map(rowToMessage) }, 200, origin)
      }
      const m = path.match(/^\/api\/admin\/messages\/(\d+)$/)
      if (m && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(Number(m[1])).run()
        return json({ ok: true }, 200, origin)
      }
      return json({ ok: false, error: 'Not found' }, 404, origin)
    }

    // 访客：提交自己的留言
    if (path === '/api/messages' && method === 'POST') {
      let body = {}
      try { body = await request.json() } catch { /* ignore */ }
      const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : ''
      const content = typeof body.content === 'string' ? body.content.trim() : ''
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitorId)) {
        return json({ ok: false, error: '访客标识无效' }, 400, origin)
      }
      if (!content || content.length > MAX_LEN) {
        return json({ ok: false, error: `留言需为 1-${MAX_LEN} 字` }, 400, origin)
      }
      const hourAgo = new Date(Date.now() - 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19)
      const { results } = await env.DB.prepare(
        'SELECT COUNT(*) AS n FROM messages WHERE visitor_id = ? AND created_at >= ?'
      ).bind(visitorId, hourAgo).all()
      if ((results?.[0]?.n || 0) >= MAX_PER_HOUR) {
        return json({ ok: false, error: '留言太频繁了，请稍后再试' }, 429, origin)
      }
      const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
      await env.DB.prepare(
        'INSERT INTO messages (visitor_id, content, created_at) VALUES (?, ?, ?)'
      ).bind(visitorId, content, createdAt).run()
      const last = await env.DB.prepare(
        'SELECT id FROM messages WHERE visitor_id = ? ORDER BY id DESC LIMIT 1'
      ).bind(visitorId).first()
      return json({ ok: true, id: last?.id || null }, 200, origin)
    }

    // 访客：读取自己的留言
    if (path === '/api/messages' && method === 'GET') {
      const visitorId = (url.searchParams.get('visitorId') || '').trim()
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitorId)) {
        return json({ ok: false, error: '访客标识无效' }, 400, origin)
      }
      const { results } = await env.DB.prepare(
        'SELECT id, content, created_at FROM messages WHERE visitor_id = ? ORDER BY id DESC LIMIT 200'
      ).bind(visitorId).all()
      return json({ ok: true, messages: (results || []).map(rowToMessage) }, 200, origin)
    }

    // 访客：删除自己的某条留言
    const ownMatch = path.match(/^\/api\/messages\/(\d+)$/)
    if (ownMatch && method === 'DELETE') {
      let body = {}
      try { body = await request.json() } catch { /* ignore */ }
      const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : ''
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitorId)) {
        return json({ ok: false, error: '访客标识无效' }, 400, origin)
      }
      await env.DB.prepare('DELETE FROM messages WHERE id = ? AND visitor_id = ?')
        .bind(Number(ownMatch[1]), visitorId).run()
      return json({ ok: true }, 200, origin)
    }

    return json({ ok: false, error: 'Not found' }, 404, origin)
  },
}
