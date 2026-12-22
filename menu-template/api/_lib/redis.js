import crypto from 'node:crypto'

export const STATE_KEY = 'menu_template:shops_v1'

export function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  return {
    configured: Boolean(url && token),
    url: url.replace(/\/+$/, ''),
    token,
  }
}

export function getServerPin() {
  const raw = (process.env.ADMIN_PIN || '').trim()
  return {
    pin: raw || '1234',
    isCustom: Boolean(raw),
  }
}

export function verifyPin(input) {
  const candidate = String(input || '').trim()
  const { pin } = getServerPin()
  const a = Buffer.from(candidate, 'utf8')
  const b = Buffer.from(pin, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function redisCommand(command) {
  const { configured, url, token } = getRedisConfig()
  if (!configured) {
    throw new Error('REDIS_NOT_CONFIGURED')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  })

  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error(`Redis HTTP ${response.status}: ${text.slice(0, 200)}`)
  }

  const json = await response.json()
  if (json.error) {
    throw new Error(`Redis error: ${json.error}`)
  }
  return json.result
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body)
  }
  const chunks = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}
