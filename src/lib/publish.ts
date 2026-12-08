/**
 * Publish pipeline for the Editorial Desk.
 *
 * One story = one branch = one pull request = one merge = one deploy.
 * posts.json is read from the base branch at publish time (so concurrent
 * edits never clobber each other), rewritten, committed, and offered as
 * a PR that GitHub Actions turns into a live deploy.
 */
import type { Article } from '../content/articles'
import {
  createBranch,
  createPull,
  encodeBase64,
  getConnection,
  mergePull,
  putFile,
  readFile,
} from './github'

export const POSTS_PATH = 'src/content/posts.json'
export const IMAGE_DIR = 'public/img/athena/uploads'
export const IMAGE_REMOTE = 'img/athena/uploads'

export function buildPostsJson(posts: Article[]): string {
  return `${JSON.stringify(posts, null, 2)}\n`
}

function requireConn() {
  const conn = getConnection()
  if (!conn) throw new Error('Not connected — open Settings first.')
  return conn
}

function uniqueBranch(action: string): string {
  const ts = Date.now().toString(36)
  const safe = action.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28)
  return `editorial/${safe || 'update'}-${ts}`
}

export interface PublishHandle {
  branch: string
}

/** Step 1 — open a working branch off the connection branch. */
export async function openPublishBranch(action: string): Promise<PublishHandle> {
  requireConn()
  const branch = uniqueBranch(action)
  await createBranch(branch)
  return { branch }
}

/**
 * Step 2 — upload pending images (cover, inline figures) to the branch.
 * Returns a map of local blob URL → remote relative path.
 */
export async function commitImages(
  handle: PublishHandle,
  files: Array<{ key: string; file: File }>,
  onNote?: (note: string) => void,
): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const { key, file } of files) {
    if (file.size > 4_000_000) {
      throw new Error(`"${file.name}" is larger than 4 MB — compress it before uploading.`)
    }
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
    const base =
      file.name
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'image'
    const name = `${Date.now().toString(36)}-${base}.${ext}`
    const buf = await file.arrayBuffer()
    let bin = ''
    new Uint8Array(buf).forEach((b) => {
      bin += String.fromCharCode(b)
    })
    await putFile({
      path: `${IMAGE_DIR}/${name}`,
      b64: bin ? btoa(bin) : '',
      message: `desk: upload image ${name}`,
      branch: handle.branch,
    })
    const remote = `${IMAGE_REMOTE}/${name}`
    map.set(key, remote)
    onNote?.(`uploaded ${name}`)
  }
  return map
}

/**
 * Step 3 — rewrite posts.json on the branch and open the pull request.
 * Reads the CURRENT file from the base branch first: if it changed since
 * this page loaded, the editor re-applies its change on top (by slug).
 */
export async function commitPostsAndOpenPr(
  handle: PublishHandle,
  nextPosts: Article[],
  opts: { title: string; prBody: string; applyOnLatest?: (latest: Article[]) => Article[] },
): Promise<{ prNumber: number; prUrl: string }> {
  const conn = requireConn()
  const latest = await readFile(POSTS_PATH, conn.branch)
  if (!latest) throw new Error(`${POSTS_PATH} was not found on ${conn.branch}.`)
  let base: Article[]
  try {
    base = JSON.parse(latest.text) as Article[]
    if (!Array.isArray(base)) throw new Error('not an array')
  } catch {
    throw new Error(`${POSTS_PATH} on ${conn.branch} is not valid JSON — fix it first.`)
  }
  const finalPosts = opts.applyOnLatest ? opts.applyOnLatest(base) : nextPosts
  await putFile({
    path: POSTS_PATH,
    b64: encodeBase64(buildPostsJson(finalPosts)),
    message: `desk: ${opts.title}`,
    sha: latest.sha,
    branch: handle.branch,
  })
  const pr = await createPull({ title: opts.title, head: handle.branch, body: opts.prBody })
  return { prNumber: pr.number, prUrl: pr.html_url }
}

/** Step 4 — merge the PR; the deploy workflow starts immediately. */
export async function mergePublishedPr(prNumber: number): Promise<void> {
  await mergePull(prNumber)
}

/** No-token fallback: download posts.json for a manual commit. */
export function downloadPostsFile(posts: Article[]): void {
  const blob = new Blob([buildPostsJson(posts)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'posts.json'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
