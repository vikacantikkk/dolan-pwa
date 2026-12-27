import crypto from 'node:crypto'

const secret = () => {
  const value = process.env.JWT_SECRET
  if (!value || value.length < 32) throw new Error('JWT_SECRET harus diisi dengan minimal 32 karakter')
  return value
}
function lifetimeSeconds() {
  const value = String(process.env.JWT_EXPIRES_IN || '8h').trim()
  if (/^\d+$/.test(value)) return Number(value)
  const match = value.match(/^(\d+)(s|m|h|d)$/i)
  if (!match) return 28800
  const unit = { s: 1, m: 60, h: 3600, d: 86400 }[match[2].toLowerCase()]
  return Number(match[1]) * unit
}
export function signToken(payload, expiresInSeconds = lifetimeSeconds()) {
  const now = Math.floor(Date.now() / 1000)
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
  const head = encode({ alg: 'HS256', typ: 'JWT' })
  const body = encode({ ...payload, iat: now, exp: now + expiresInSeconds })
  const input = `${head}.${body}`
  const signature = crypto.createHmac('sha256', secret()).update(input).digest('base64url')
  return `${input}.${signature}`
}
export function verifyToken(token) {
  const parts = String(token || '').split('.')
  if (parts.length !== 3) return null
  const input = `${parts[0]}.${parts[1]}`
  const expected = crypto.createHmac('sha256', secret()).update(input).digest()
  let actual
  try { actual = Buffer.from(parts[2], 'base64url') } catch { return null }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null
  } catch { return null }
}
