/**
 * GitHub REST helpers for the Editorial Desk.
 *
 * The connection (owner / repo / branch / token) is stored ONLY in this
 * browser's localStorage and the token is sent exclusively to
 * api.github.com. Nothing touches any other host.
 */

export interface Connection {
  owner: string
  repo: string
  branch: string
  token: string
}

const KEY = 'athena_editorial_connection'

export function getConnection(): Connection | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as Partial<Connection>
    if (c.owner && c.repo && c.token) {
      return { owner: c.owner, repo: c.repo, branch: c.branch || 'main', token: c.token }
    }
    return null
  } catch {
    return null
  }
}

export function saveConnection(c: Connection): void {
  localStorage.setItem(KEY, JSON.stringify(c))
}

export function clearConnection(): void {
  localStorage.removeItem(KEY)
}

function authHeaders(): Record<string, string> {
  const conn = getConnection()
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${conn?.token ?? ''}`,
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

async function raise(res: Response): Promise<never> {
  let msg = `GitHub API ${res.status}`
  try {
    const j = (await res.json()) as { message?: string }
    if (j.message) msg += ` — ${j.message}`
  } catch {
    /* body was not JSON */
  }
  if (res.status === 401) msg += ' (token invalid or expired)'
  if (res.status === 403) msg += ' (token needs Contents: read/write and Pull requests: read/write)'
  throw new Error(msg)
}

async function gh<T>(path: string, init?: RequestInit): Promise<T> {
  if (!getConnection()) throw new Error('Not connected — open Settings first.')
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      ...authHeaders(),
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })
  if (!res.ok) await raise(res)
  return res.json() as Promise<T>
}

export function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  bytes.forEach((b) => {
    bin += String.fromCharCode(b)
  })
  return btoa(bin)
}

export function decodeBase64(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ''))
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export interface FileRead {
  text: string
  sha: string
}

/** Read a file from the connection branch (or a given ref). null = 404. */
export async function readFile(path: string, ref?: string): Promise<FileRead | null> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  const q = ref ?? conn.branch
  const res = await fetch(
    `https://api.github.com/repos/${conn.owner}/${conn.repo}/contents/${path}?ref=${encodeURIComponent(q)}`,
    { headers: authHeaders() },
  )
  if (res.status === 404) return null
  if (!res.ok) await raise(res)
  const j = (await res.json()) as { content: string; sha: string }
  return { text: decodeBase64(j.content), sha: j.sha }
}

export interface PutFile {
  path: string
  /** base64 content */
  b64: string
  message: string
  sha?: string
  branch?: string
}

/** Create or update a single file. */
export async function putFile(opts: PutFile): Promise<void> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  await gh(`/repos/${conn.owner}/${conn.repo}/contents/${opts.path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message: opts.message,
      content: opts.b64,
      sha: opts.sha,
      branch: opts.branch ?? conn.branch,
    }),
  })
}

/** Create a branch from the connection branch. Idempotent. */
export async function createBranch(name: string): Promise<void> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  try {
    await gh(`/repos/${conn.owner}/${conn.repo}/git/ref/heads/${encodeURIComponent(name)}`)
    return // already exists — reuse it
  } catch {
    /* does not exist yet — create below */
  }
  const base = await gh<{ object: { sha: string } }>(
    `/repos/${conn.owner}/${conn.repo}/git/ref/heads/${conn.branch}`,
  )
  await gh(`/repos/${conn.owner}/${conn.repo}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${name}`, sha: base.object.sha }),
  })
}

export interface PullInfo {
  number: number
  html_url: string
}

export async function createPull(opts: {
  title: string
  head: string
  body: string
}): Promise<PullInfo> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  return gh<PullInfo>(`/repos/${conn.owner}/${conn.repo}/pulls`, {
    method: 'POST',
    body: JSON.stringify({
      title: opts.title,
      head: opts.head,
      base: conn.branch,
      body: opts.body,
    }),
  })
}

export async function mergePull(number: number): Promise<void> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  const res = await fetch(
    `https://api.github.com/repos/${conn.owner}/${conn.repo}/pulls/${number}/merge`,
    {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    },
  )
  if (!res.ok) await raise(res)
  const j = (await res.json()) as { merged?: boolean; message?: string }
  if (j.merged === false) throw new Error(j.message || 'Merge was refused.')
}

export interface WhoAmI {
  login: string
}

/** Verify token + repo access. Throws with a readable message on failure. */
export async function testConnection(): Promise<{ login: string; repo: string; branch: string }> {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  const me = await gh<WhoAmI>('/user')
  await gh<{ name: string }>(`/repos/${conn.owner}/${conn.repo}`)
  await gh<{ name: string }>(`/repos/${conn.owner}/${conn.repo}/branches/${conn.branch}`)
  return { login: me.login, repo: `${conn.owner}/${conn.repo}`, branch: conn.branch }
}

export interface DeployRun {
  status: string
  conclusion: string | null
  html_url: string
  updated_at: string
}

/** Latest deploy workflow run — null when unavailable (no token / no runs). */
export async function latestDeploy(): Promise<DeployRun | null> {
  const conn = getConnection()
  if (!conn) return null
  try {
    const data = await gh<{ workflow_runs: Array<{ name?: string; path?: string; status: string; conclusion: string | null; html_url: string; updated_at: string }> }>(
      `/repos/${conn.owner}/${conn.repo}/actions/runs?per_page=20`,
    )
    const run = data.workflow_runs.find(
      (r) => (r.name ?? '').toLowerCase().includes('deploy') || (r.path ?? '').includes('deploy'),
    )
    if (!run) return null
    return {
      status: run.status,
      conclusion: run.conclusion,
      html_url: run.html_url,
      updated_at: run.updated_at,
    }
  } catch {
    return null
  }
}
