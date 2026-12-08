/**
 * Shared-element memory for index → essay navigation.
 * The story card records its cover rect; the article page grows the
 * hero image out of it (FLIP). Reduced-motion callers skip storing.
 */
let stored: { slug: string; rect: DOMRect } | null = null

export function rememberCardRect(slug: string, el: HTMLElement): void {
  stored = { slug, rect: el.getBoundingClientRect() }
}

export function takeCardRect(slug: string): DOMRect | null {
  if (stored && stored.slug === slug) {
    const { rect } = stored
    stored = null
    return rect
  }
  stored = null
  return null
}
