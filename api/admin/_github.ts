import {
  createDefaultCatalogControls,
  validateAndNormalizeCatalogControls,
} from '../../src/config/catalogControls.js'
import type { CatalogControlsFile } from '../../src/config/catalogControls.js'

const DEFAULT_BRANCH = 'main'
const DEFAULT_CONTROLS_PATH = 'src/data/catalog-controls.json'
const DEFAULT_GITHUB_API_BASE = 'https://api.github.com'
const DEFAULT_COMMIT_MESSAGE = 'chore(admin): actualizar controles del catalogo'

export interface GitHubControlsConfig {
  token: string
  owner: string
  repo: string
  branch: string
  path: string
  apiBaseUrl: string
}

export class GitHubControlsError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'GitHubControlsError'
    this.status = status
  }
}

export function resolveGitHubConfig(
  env: NodeJS.ProcessEnv = process.env,
): GitHubControlsConfig | null {
  const token = env.GITHUB_TOKEN?.trim() ?? ''
  const owner = env.GITHUB_OWNER?.trim() ?? ''
  const repo = env.GITHUB_REPO?.trim() ?? ''
  if (!token || !owner || !repo) {
    return null
  }

  const branch = env.GITHUB_BRANCH?.trim() || DEFAULT_BRANCH
  const path = (env.GITHUB_CONTROLS_PATH?.trim() || DEFAULT_CONTROLS_PATH).replace(
    /^\/+/,
    '',
  )
  const apiBaseUrl = (
    env.GITHUB_API_BASE_URL?.trim() || DEFAULT_GITHUB_API_BASE
  ).replace(/\/+$/, '')

  return { token, owner, repo, branch, path, apiBaseUrl }
}

function encodeContentsPath(path: string): string {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

function buildGitHubHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'pharma-wasi-admin-panel',
  }
}

interface GitHubGetContentResponse {
  content?: string
  encoding?: string
  sha?: string
}

interface GitHubPutContentResponse {
  content?: { sha?: string }
  commit?: { sha?: string }
}

export interface GitHubControlsResult {
  controls: CatalogControlsFile
  sha: string | null
  branch: string
  path: string
}

export async function fetchControlsFromGitHub(
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubControlsResult> {
  const config = resolveGitHubConfig(env)
  if (!config) {
    throw new GitHubControlsError(
      'Faltan variables de GitHub en Vercel (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO).',
      503,
    )
  }

  const url = `${config.apiBaseUrl}/repos/${encodeURIComponent(
    config.owner,
  )}/${encodeURIComponent(config.repo)}/contents/${encodeContentsPath(
    config.path,
  )}?ref=${encodeURIComponent(config.branch)}`

  const response = await fetchImpl(url, {
    method: 'GET',
    headers: buildGitHubHeaders(config.token),
  })

  if (response.status === 404) {
    return {
      controls: createDefaultCatalogControls(),
      sha: null,
      branch: config.branch,
      path: config.path,
    }
  }

  if (!response.ok) {
    throw new GitHubControlsError(
      response.status === 401 || response.status === 403
        ? 'No se pudo autenticar con GitHub. Verifica GITHUB_TOKEN y el permiso Contents (Read and write).'
        : `GitHub devolvió HTTP ${response.status} al leer los controles.`,
      response.status >= 500 ? 502 : response.status,
    )
  }

  const payload = (await response.json()) as GitHubGetContentResponse
  if (!payload.content || typeof payload.content !== 'string') {
    throw new GitHubControlsError(
      'La respuesta de GitHub no incluyó el contenido de catalog-controls.json.',
      502,
    )
  }

  const decoded = Buffer.from(
    payload.content.replace(/\s+/g, ''),
    'base64',
  ).toString('utf8')

  let parsed: unknown
  try {
    parsed = JSON.parse(decoded) as unknown
  } catch {
    throw new GitHubControlsError(
      'El archivo catalog-controls.json en GitHub no contiene JSON válido.',
      502,
    )
  }

  const validated = validateAndNormalizeCatalogControls(parsed)
  if (!validated.ok) {
    throw new GitHubControlsError(
      `El archivo catalog-controls.json en GitHub tiene un formato inválido: ${validated.error}`,
      502,
    )
  }

  return {
    controls: validated.data,
    sha: typeof payload.sha === 'string' ? payload.sha : null,
    branch: config.branch,
    path: config.path,
  }
}

export interface SaveControlsInput {
  controls: unknown
  sha: string | null
  username: string
  message?: string
}

export interface SaveControlsResult {
  controls: CatalogControlsFile
  sha: string | null
  commitSha: string | null
  branch: string
  path: string
}

export async function saveControlsToGitHub(
  input: SaveControlsInput,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<SaveControlsResult> {
  const config = resolveGitHubConfig(env)
  if (!config) {
    throw new GitHubControlsError(
      'Faltan variables de GitHub en Vercel (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO).',
      503,
    )
  }

  const validated = validateAndNormalizeCatalogControls(input.controls)
  if (!validated.ok) {
    throw new GitHubControlsError(validated.error, 400)
  }

  const nowIso = new Date().toISOString()
  const finalControls: CatalogControlsFile = {
    ...validated.data,
    updatedAt: nowIso,
    updatedBy: input.username,
  }

  const encodedContent = Buffer.from(
    `${JSON.stringify(finalControls, null, 2)}\n`,
    'utf8',
  ).toString('base64')

  const body: Record<string, unknown> = {
    message: input.message?.trim() || DEFAULT_COMMIT_MESSAGE,
    branch: config.branch,
    content: encodedContent,
  }
  if (typeof input.sha === 'string' && input.sha.trim().length > 0) {
    body.sha = input.sha.trim()
  }

  const url = `${config.apiBaseUrl}/repos/${encodeURIComponent(
    config.owner,
  )}/${encodeURIComponent(config.repo)}/contents/${encodeContentsPath(
    config.path,
  )}`

  const response = await fetchImpl(url, {
    method: 'PUT',
    headers: {
      ...buildGitHubHeaders(config.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (response.status === 409) {
    throw new GitHubControlsError(
      'El archivo catalog-controls.json fue actualizado en GitHub mientras editabas. Recarga los cambios antes de volver a guardar.',
      409,
    )
  }

  if (!response.ok) {
    throw new GitHubControlsError(
      response.status === 401 || response.status === 403
        ? 'No tienes permisos para escribir en el repositorio. Verifica GITHUB_TOKEN (Contents: Read and write).'
        : `GitHub devolvió HTTP ${response.status} al guardar los controles.`,
      response.status >= 500 ? 502 : response.status,
    )
  }

  const result = (await response.json()) as GitHubPutContentResponse
  return {
    controls: finalControls,
    sha: result.content?.sha ?? null,
    commitSha: result.commit?.sha ?? null,
    branch: config.branch,
    path: config.path,
  }
}
