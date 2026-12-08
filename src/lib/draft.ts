/**
 * Local editor drafts — browser localStorage only.
 * Drafts survive navigation and reloads; they are never sent anywhere.
 * Publishing (via the Editorial Desk) is what makes a post public.
 */

const KEY = 'athena_editorial_draft_'

export interface DraftMeta {
  title?: string
  updatedAt?: number
}

export function draftKey(slug: string): string {
  return `${KEY}${slug || 'untitled'}`
}

export function saveDraft(slug: string, data: unknown): void {
  try {
    localStorage.setItem(draftKey(slug), JSON.stringify(data))
  } catch {
    /* quota — drafts are best-effort */
  }
}

export function loadDraft<T>(slug: string): T | null {
  try {
    const raw = localStorage.getItem(draftKey(slug))
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function clearDraft(slug: string): void {
  localStorage.removeItem(draftKey(slug))
}

export interface StoredDraft extends DraftMeta {
  slug: string
}

/** All stored drafts, newest first (for the dashboard). */
export function listDrafts(): StoredDraft[] {
  const out: StoredDraft[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(KEY)) continue
      const slug = key.slice(KEY.length)
      const meta = loadDraft<DraftMeta>(slug)
      out.push({ slug, title: meta?.title, updatedAt: meta?.updatedAt })
    }
  } catch {
    /* ignore */
  }
  return out.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
}
