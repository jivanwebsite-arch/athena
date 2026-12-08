/** Shared helpers for the Editorial Desk (forms, validation, formatting). */
import type { Article, Block, Stream } from '../content/articles'

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72)
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** "2026-11-28" → "28 November 2026" (matches the journal's style). */
export function formatDisplayDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function estimateReadingTime(blocks: Block[]): string {
  const words = blocks
    .map((b) => ('text' in b ? b.text : `${b.alt} ${b.caption ?? ''}`))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return `${Math.max(1, Math.ceil(words / 230))} min read`
}

export function countWords(blocks: Block[]): number {
  return blocks
    .map((b) => ('text' in b ? b.text : `${b.alt} ${b.caption ?? ''}`))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
}

/** Recursively swap local blob URLs for their uploaded remote paths. */
export function swapPaths<T>(node: T, map: Map<string, string>): T {
  if (typeof node === 'string') return (map.get(node) ?? node) as T
  if (Array.isArray(node)) return node.map((n) => swapPaths(n, map)) as T
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(node)) out[k] = swapPaths(v, map)
    return out as T
  }
  return node
}

export interface EditorForm {
  slug: string
  title: string
  category: string
  stream: Stream
  date: string
  excerpt: string
  cover: string
  coverAlt: string
  tags: string
  featured: boolean
  blocks: Block[]
}

export function emptyForm(): EditorForm {
  return {
    slug: '',
    title: '',
    category: '',
    stream: 'modern',
    date: todayIso(),
    excerpt: '',
    cover: '',
    coverAlt: '',
    tags: '',
    featured: false,
    blocks: [{ type: 'p', text: '' }],
  }
}

export function formToArticle(form: EditorForm): Article {
  const tags = form.tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
  return {
    slug: form.slug.trim(),
    title: form.title.trim(),
    category: form.category,
    date: form.date,
    displayDate: formatDisplayDate(form.date),
    readingTime: estimateReadingTime(form.blocks),
    cover: form.cover,
    coverAlt: form.coverAlt.trim() || form.title.trim(),
    excerpt: form.excerpt.trim(),
    tags,
    stream: form.stream,
    ...(form.featured ? { featured: true } : {}),
    author: {
      name: 'The Editors',
      role: 'ATHENA Journal',
      bio: 'The editorial desk of ATHENA — writers, readers, and keepers of the owl’s night shift.',
    },
    body: form.blocks,
  }
}

export function articleToForm(a: Article): EditorForm {
  return {
    slug: a.slug,
    title: a.title,
    category: a.category,
    date: a.date,
    excerpt: a.excerpt,
    cover: a.cover,
    coverAlt: a.coverAlt,
    tags: a.tags.join(', '),
    stream: a.stream ?? 'modern',
    featured: Boolean(a.featured),
    blocks: a.body.map((b) => ({ ...b })),
  }
}

export type FieldErrors = Partial<Record<keyof EditorForm | 'blocks', string>>

export function validateForm(form: EditorForm, existing: Article[], selfSlug?: string): FieldErrors {
  const errs: FieldErrors = {}
  if (!form.title.trim()) errs.title = 'A title is required.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug.trim())) {
    errs.slug = 'Lowercase letters, numbers and hyphens only.'
  } else if (existing.some((a) => a.slug === form.slug.trim() && a.slug !== selfSlug)) {
    errs.slug = 'That slug is already taken.'
  }
  if (!form.category) errs.category = 'Choose a topic.'
  if (!form.date) errs.date = 'A publish date is required.'
  if (!form.excerpt.trim()) errs.excerpt = 'Write a one-sentence excerpt.'
  if (!form.cover.trim()) errs.cover = 'Add a cover image (upload or path).'
  if (form.blocks.length === 0 || form.blocks.every((b) => !('text' in b) || !b.text.trim())) {
    errs.blocks = 'The story needs at least one block of text.'
  }
  return errs
}

export function errorList(errs: FieldErrors): string[] {
  return Object.values(errs).filter(Boolean) as string[]
}
