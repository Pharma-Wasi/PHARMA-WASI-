import type { CatalogControlsFile } from '@/config/catalogControls'

export interface AdminSessionResult {
  authenticated: boolean
  username?: string
  expiresAt?: string
  error?: string
  status?: number
}

export interface AdminControlsResponse {
  ok: boolean
  controls?: CatalogControlsFile
  sha?: string | null
  branch?: string
  path?: string
  error?: string
  status?: number
}

export interface SaveAdminControlsResult {
  ok: boolean
  conflict?: boolean
  controls?: CatalogControlsFile
  sha?: string | null
  commitSha?: string | null
  error?: string
  status?: number
}

async function safeReadJson(response: Response): Promise<Record<string, unknown>> {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return {}
  }
  try {
    return (await response.json()) as Record<string, unknown>
  } catch {
    return {}
  }
}

export async function getAdminSession(): Promise<AdminSessionResult> {
  try {
    const response = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    const data = await safeReadJson(response)
    if (!response.ok || data.authenticated !== true) {
      return {
        authenticated: false,
        status: response.status,
        error: typeof data.error === 'string' ? data.error : undefined,
      }
    }
    return {
      authenticated: true,
      username: typeof data.username === 'string' ? data.username : undefined,
      expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : undefined,
      status: response.status,
    }
  } catch {
    return {
      authenticated: false,
      error: 'No se pudo verificar la sesión con el servidor.',
    }
  }
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<AdminSessionResult> {
  try {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    })
    const data = await safeReadJson(response)
    if (!response.ok || data.authenticated !== true) {
      return {
        authenticated: false,
        status: response.status,
        error:
          typeof data.error === 'string'
            ? data.error
            : 'No se pudo iniciar sesión. Verifica tus credenciales.',
      }
    }
    return {
      authenticated: true,
      username: typeof data.username === 'string' ? data.username : username,
      expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : undefined,
      status: response.status,
    }
  } catch {
    return {
      authenticated: false,
      error: 'Error de conexión al intentar iniciar sesión.',
    }
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
  } catch {
    // Limpiar sesión local aunque falle la red
  }
}

export async function getAdminControls(): Promise<AdminControlsResponse> {
  try {
    const response = await fetch('/api/admin/controls', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    const data = await safeReadJson(response)
    if (!response.ok || !data.controls) {
      return {
        ok: false,
        status: response.status,
        error:
          typeof data.error === 'string'
            ? data.error
            : 'No se pudieron cargar los controles desde GitHub.',
      }
    }
    return {
      ok: true,
      controls: data.controls as CatalogControlsFile,
      sha: typeof data.sha === 'string' ? data.sha : null,
      branch: typeof data.branch === 'string' ? data.branch : undefined,
      path: typeof data.path === 'string' ? data.path : undefined,
      status: response.status,
    }
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al leer los controles desde GitHub.',
    }
  }
}

export async function saveAdminControls(
  controls: CatalogControlsFile,
  sha: string | null,
): Promise<SaveAdminControlsResult> {
  try {
    const response = await fetch('/api/admin/controls', {
      method: 'PUT',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ controls, sha }),
    })
    const data = await safeReadJson(response)
    if (!response.ok || data.ok !== true || !data.controls) {
      return {
        ok: false,
        conflict: response.status === 409 || data.conflict === true,
        status: response.status,
        error:
          typeof data.error === 'string'
            ? data.error
            : 'No se pudieron guardar los cambios en GitHub.',
      }
    }
    return {
      ok: true,
      controls: data.controls as CatalogControlsFile,
      sha: typeof data.sha === 'string' ? data.sha : null,
      commitSha: typeof data.commitSha === 'string' ? data.commitSha : null,
      status: response.status,
    }
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al publicar los cambios en GitHub.',
    }
  }
}
