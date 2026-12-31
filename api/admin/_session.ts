import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const ADMIN_SESSION_COOKIE = 'pw_admin_session'
export const SESSION_TTL_SECONDS = 12 * 60 * 60 // 12 horas

export interface AdminSessionPayload {
  sub: string
  iat: number
  exp: number
}

export interface AdminAuthConfig {
  username: string
  password: string
  secret: string
}

export function resolveAdminAuthConfig(
  env: NodeJS.ProcessEnv = process.env,
): AdminAuthConfig | null {
  const username = env.ADMIN_USERNAME?.trim() ?? ''
  const password = env.ADMIN_PASSWORD ?? ''
  const secret = env.ADMIN_SESSION_SECRET?.trim() ?? ''
  if (!username || !password || !secret) {
    return null
  }
  return { username, password, secret }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = createHash('sha256').update(a, 'utf8').digest()
  const digestB = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(digestA, digestB)
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function fromBase64Url(input: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4)
  return Buffer.from(
    padded.replace(/-/g, '+').replace(/_/g, '/'),
    'base64',
  ).toString('utf8')
}

function computeSignature(encodedPayload: string, secret: string): string {
  const mac = createHmac('sha256', secret).update(encodedPayload, 'utf8').digest()
  return toBase64Url(mac)
}

export function signSessionToken(
  username: string,
  secret: string,
  nowMs = Date.now(),
): { token: string; expiresAt: string } {
  const iat = Math.floor(nowMs / 1000)
  const exp = iat + SESSION_TTL_SECONDS
  const payload: AdminSessionPayload = { sub: username, iat, exp }
  const encodedPayload = toBase64Url(JSON.stringify(payload))
  const signature = computeSignature(encodedPayload, secret)
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(exp * 1000).toISOString(),
  }
}

export function verifySessionToken(
  token: string,
  secret: string,
  expectedUsername?: string,
  nowMs = Date.now(),
): { valid: true; username: string; expiresAt: string } | { valid: false } {
  if (!token || !secret) return { valid: false }

  const parts = token.split('.')
  if (parts.length !== 2) return { valid: false }
  const [encodedPayload, providedSignature] = parts
  if (!encodedPayload || !providedSignature) return { valid: false }

  const expectedSignature = computeSignature(encodedPayload, secret)
  if (!timingSafeStringEqual(providedSignature, expectedSignature)) {
    return { valid: false }
  }

  const decoded = fromBase64Url(encodedPayload)
  if (!decoded) return { valid: false }

  let payload: Partial<AdminSessionPayload>
  try {
    payload = JSON.parse(decoded) as Partial<AdminSessionPayload>
  } catch {
    return { valid: false }
  }

  if (
    typeof payload.sub !== 'string' ||
    !payload.sub.trim() ||
    typeof payload.exp !== 'number' ||
    !Number.isFinite(payload.exp)
  ) {
    return { valid: false }
  }

  const nowSec = Math.floor(nowMs / 1000)
  if (payload.exp <= nowSec) {
    return { valid: false }
  }

  if (expectedUsername && !timingSafeStringEqual(payload.sub, expectedUsername)) {
    return { valid: false }
  }

  return {
    valid: true,
    username: payload.sub,
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  }
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {}
  if (!cookieHeader) return cookies

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const rawValue = part.slice(eqIndex + 1).trim()
    if (!key) continue
    try {
      cookies[key] = decodeURIComponent(rawValue)
    } catch {
      cookies[key] = rawValue
    }
  }
  return cookies
}

export function isSecureCookieEnv(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return (
    env.VERCEL === '1' ||
    env.NODE_ENV === 'production' ||
    request.url.startsWith('https://')
  )
}

export function buildSessionCookie(token: string, secure: boolean): string {
  const attributes = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (secure) attributes.push('Secure')
  return attributes.join('; ')
}

export function buildClearSessionCookie(secure: boolean): string {
  const attributes = [
    `${ADMIN_SESSION_COOKIE}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    'Max-Age=0',
  ]
  if (secure) attributes.push('Secure')
  return attributes.join('; ')
}

export function jsonNoStore(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...extraHeaders,
    },
  })
}

export function requireAdminSession(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
):
  | { ok: true; username: string; expiresAt: string }
  | { ok: false; response: Response } {
  const auth = resolveAdminAuthConfig(env)
  if (!auth) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          authenticated: false,
          error:
            'El panel administrador no está configurado. Define ADMIN_USERNAME, ADMIN_PASSWORD y ADMIN_SESSION_SECRET en Vercel.',
        },
        503,
      ),
    }
  }

  const cookies = parseCookies(request.headers.get('cookie'))
  const token = cookies[ADMIN_SESSION_COOKIE] ?? ''
  const verified = verifySessionToken(token, auth.secret, auth.username)

  if (!verified.valid) {
    return {
      ok: false,
      response: jsonNoStore(
        { authenticated: false, error: 'Sesión no válida o expirada.' },
        401,
      ),
    }
  }

  return {
    ok: true,
    username: verified.username,
    expiresAt: verified.expiresAt,
  }
}
