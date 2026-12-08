/**
 * ATHENA — article content architecture.
 *
 * ┌─ HOW TO PUBLISH A NEW STORY ─────────────────────────────────────┐
 * │ Use the Editorial Desk: #/admin — write, preview, and publish    │
 * │ through a pull request (GitHub token stored in your browser).    │
 * │ Story data lives in src/content/posts.json; this file holds the  │
 * │ types and helpers. Manual edits to posts.json also work.         │
 * └──────────────────────────────────────────────────────────────┘
 */

import postsData from './posts.json'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string }

export interface Author {
  name: string
  role: string
  bio: string
}

/** Editorial stream — separates classical from contemporary voices. */
export type Stream = 'ancient' | 'modern'

export interface Article {
  slug: string
  title: string
  category: string
  date: string // ISO
  displayDate: string
  readingTime: string
  cover: string
  coverAlt: string
  excerpt: string
  tags: string[]
  /** 'ancient' = classical/mythological essays · 'modern' = contemporary commentary */
  stream?: Stream
  featured?: boolean
  author: Author
  body: Block[]
}

export const editors: Author = {
  name: 'The Editors',
  role: 'ATHENA Journal',
  bio: 'The editorial desk of ATHENA — writers, readers, and keepers of the owl’s night shift.',
}


/** The published stories — data lives in posts.json (admin-managed). */
export const articles: Article[] = postsData as unknown as Article[]

/* ---------- helpers ---------- */

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug)
}

export function featuredArticle(): Article {
  return articles.find((a) => a.featured) ?? articles[0]
}

export function latestArticles(limit?: number): Article[] {
  const rest = articles.filter((a) => !a.featured)
  return limit ? rest.slice(0, limit) : rest
}

export function articlesByCategory(slug: string): Article[] {
  return articles.filter((a) => a.category === slug)
}

export function categoryCount(slug: string): number {
  return articlesByCategory(slug).length
}

export function relatedArticles(article: Article, limit = 3): Article[] {
  const same = articles.filter(
    (a) => a.category === article.category && a.slug !== article.slug,
  )
  const others = articles.filter(
    (a) => a.category !== article.category && a.slug !== article.slug,
  )
  return [...same, ...others].slice(0, limit)
}

export function adjacentArticles(slug: string): {
  prev?: Article
  next?: Article
} {
  const i = articles.findIndex((a) => a.slug === slug)
  return {
    prev: i > 0 ? articles[i - 1] : undefined,
    next: i >= 0 && i < articles.length - 1 ? articles[i + 1] : undefined,
  }
}
