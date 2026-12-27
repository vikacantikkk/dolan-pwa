export type Pairing = { code: string; expires: number }
const key = 'dolan-pairing'
let memoryPairing: Pairing | null = null
function validPairing(value: unknown): value is Pairing {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Pairing
  return typeof candidate.code === 'string' && /^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(candidate.code) &&
    Number.isFinite(candidate.expires) && candidate.expires > Date.now()
}
export function createPairing(): Pairing {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const random = new Uint32Array(6)
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(random)
  else random.forEach((_, i) => { random[i] = Math.floor(Math.random() * 0x100000000) })
  const raw = Array.from(random, n => alphabet[n % alphabet.length]).join('')
  const pairing = { code: raw.slice(0,3) + '-' + raw.slice(3), expires: Date.now() + 300000 }
  memoryPairing = pairing
  try { localStorage.setItem(key, JSON.stringify(pairing)) } catch { /* local storage unavailable */ }
  return pairing
}
export function readPairing(): Pairing | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    return validPairing(value) ? value : null
  } catch { return validPairing(memoryPairing) ? memoryPairing : null }
}
export function clearPairing() {
  memoryPairing = null
  try { localStorage.removeItem(key) } catch { /* local storage unavailable */ }
}
