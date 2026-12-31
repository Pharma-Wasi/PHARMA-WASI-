import {
  GitHubControlsError,
  fetchControlsFromGitHub,
  saveControlsToGitHub,
} from './_github.js'
import { jsonNoStore, requireAdminSession } from './_session.js'

export async function handleAdminControlsGet(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonNoStore({ error: 'Método no permitido.' }, 405)
  }

  const session = requireAdminSession(request, env)
  if (!session.ok) {
    return session.response
  }

  try {
    const result = await fetchControlsFromGitHub(env, fetchImpl)
    return jsonNoStore(result, 200)
  } catch (error) {
    if (error instanceof GitHubControlsError) {
      return jsonNoStore({ error: error.message }, error.status)
    }
    return jsonNoStore(
      { error: 'No se pudieron obtener los controles desde GitHub.' },
      500,
    )
  }
}

export async function handleAdminControlsPut(
  request: Request,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== 'PUT') {
    return jsonNoStore({ error: 'Método no permitido.' }, 405)
  }

  const session = requireAdminSession(request, env)
  if (!session.ok) {
    return session.response
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonNoStore({ error: 'Cuerpo JSON inválido.' }, 400)
  }

  const record = (body ?? {}) as Record<string, unknown>
  if (!('controls' in record)) {
    return jsonNoStore(
      { error: 'Falta el objeto controls en la solicitud.' },
      400,
    )
  }

  const sha =
    typeof record.sha === 'string'
      ? record.sha
      : record.sha === null || record.sha === undefined
        ? null
        : ''

  if (sha === '') {
    return jsonNoStore(
      { error: 'El campo sha debe ser una cadena válida o null.' },
      400,
    )
  }

  try {
    const saved = await saveControlsToGitHub(
      {
        controls: record.controls,
        sha,
        username: session.username,
      },
      env,
      fetchImpl,
    )
    return jsonNoStore({ ok: true, ...saved }, 200)
  } catch (error) {
    if (error instanceof GitHubControlsError) {
      return jsonNoStore(
        {
          error: error.message,
          ...(error.status === 409 ? { conflict: true } : {}),
        },
        error.status,
      )
    }
    return jsonNoStore(
      { error: 'No se pudieron guardar los controles en GitHub.' },
      500,
    )
  }
}

export async function GET(request: Request): Promise<Response> {
  return handleAdminControlsGet(request)
}

export async function PUT(request: Request): Promise<Response> {
  return handleAdminControlsPut(request)
}
