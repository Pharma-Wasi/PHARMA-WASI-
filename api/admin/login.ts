import {
  buildSessionCookie,
  isSecureCookieEnv,
  jsonNoStore,
  resolveAdminAuthConfig,
  signSessionToken,
  timingSafeStringEqual,
} from './_session.js'

export async function handleAdminLogin(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonNoStore({ error: 'Método no permitido.' }, 405)
  }

  const auth = resolveAdminAuthConfig(env)
  if (!auth) {
    return jsonNoStore(
      {
        error:
          'El panel administrador no está configurado. Define ADMIN_USERNAME, ADMIN_PASSWORD y ADMIN_SESSION_SECRET en Vercel.',
      },
      503,
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonNoStore({ error: 'Cuerpo JSON inválido.' }, 400)
  }

  const record = (body ?? {}) as Record<string, unknown>
  const username = typeof record.username === 'string' ? record.username.trim() : ''
  const password = typeof record.password === 'string' ? record.password : ''

  if (!username || !password) {
    return jsonNoStore({ error: 'Ingresa tu usuario y contraseña.' }, 400)
  }

  const usernameMatches = timingSafeStringEqual(username, auth.username)
  const passwordMatches = timingSafeStringEqual(password, auth.password)

  if (!usernameMatches || !passwordMatches) {
    return jsonNoStore({ error: 'Usuario o contraseña incorrectos.' }, 401)
  }

  const { token, expiresAt } = signSessionToken(auth.username, auth.secret)
  const cookie = buildSessionCookie(token, isSecureCookieEnv(request, env))

  return jsonNoStore(
    { authenticated: true, username: auth.username, expiresAt },
    200,
    { 'Set-Cookie': cookie },
  )
}

export async function POST(request: Request): Promise<Response> {
  return handleAdminLogin(request)
}
