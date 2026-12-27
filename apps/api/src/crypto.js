import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCb)
const KEY_LENGTH = 64

export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url')

export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex')

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(String(password), salt, KEY_LENGTH)
  return `scrypt$${salt}$${Buffer.from(derived).toString('hex')}`
}

export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false
  const [scheme, salt, hashHex] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const derived = Buffer.from(await scrypt(String(password), salt, expected.length))
  return expected.length === derived.length && timingSafeEqual(expected, derived)
}

const encodeJson = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
const decodeJson = (segment) => JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'))
const signSegment = (input, secret) => createHmac('sha256', secret).update(input).digest('base64url')

export function signJwt(payload, secret, expiresInSeconds = 7 * 24 * 3600) {
  const now = Math.floor(Date.now() / 1000)
  const headerSegment = encodeJson({ alg: 'HS256', typ: 'JWT' })
  const payloadSegment = encodeJson({ ...payload, iat: now, exp: now + expiresInSeconds })
  const signingInput = `${headerSegment}.${payloadSegment}`
  return `${signingInput}.${signSegment(signingInput, secret)}`
}

export function verifyJwt(token, secret) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [headerSegment, payloadSegment, signature] = parts
  const expected = signSegment(`${headerSegment}.${payloadSegment}`, secret)
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null
  try {
    const payload = decodeJson(payloadSegment)
    if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}
