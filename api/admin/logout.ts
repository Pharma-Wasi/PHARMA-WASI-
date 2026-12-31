import {
  buildClearSessionCookie,
  isSecureCookieEnv,
  jsonNoStore,
} from './_session.js'

export async function handleAdminLogout(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonNoStore({ error: 'Método no permitido.' }, 405)
  }

  const cookie = buildClearSessionCookie(isSecureCookieEnv(request, env))
  return jsonNoStore({ authenticated: false }, 200, { 'Set-Cookie': cookie })
}

export async function POST(request: Request): Promise<Response> {
  return handleAdminLogout(request)
}
