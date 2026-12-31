import { jsonNoStore, requireAdminSession } from './_session.js'

export async function handleAdminSession(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonNoStore({ error: 'Método no permitido.' }, 405)
  }

  const session = requireAdminSession(request, env)
  if (!session.ok) {
    return session.response
  }

  return jsonNoStore({
    authenticated: true,
    username: session.username,
    expiresAt: session.expiresAt,
  })
}

export async function GET(request: Request): Promise<Response> {
  return handleAdminSession(request)
}
