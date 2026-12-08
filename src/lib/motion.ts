import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './gsap'

/**
 * Shared motion utilities. Every helper is a no-op under
 * prefers-reduced-motion — content stays visible and static.
 */

/** Word-by-word masked reveal for headings. */
export function revealWords(el: HTMLElement, delay = 0) {
  if (prefersReducedMotion()) return null
  const split = new SplitText(el, { type: 'words', wordsClass: 'word', mask: 'words' })
  return gsap.from(split.words, {
    yPercent: 115,
    duration: 1.05,
    ease: 'power4.out',
    stagger: 0.055,
    delay,
    scrollTrigger: { trigger: el, start: 'top 86%', once: true },
  })
}

/** Staggered rise for a group of elements inside a scope. */
export function revealGroup(
  els: Element[],
  trigger: Element,
  opts: { start?: string; stagger?: number; y?: number } = {},
) {
  if (prefersReducedMotion() || els.length === 0) return null
  return gsap.from(els, {
    autoAlpha: 0,
    y: opts.y ?? 44,
    duration: 1,
    ease: 'power3.out',
    stagger: opts.stagger ?? 0.09,
    scrollTrigger: { trigger, start: opts.start ?? 'top 84%', once: true },
  })
}

/** Clip-path reveal for images (from bottom). */
export function revealImage(el: HTMLElement) {
  if (prefersReducedMotion()) return null
  return gsap.fromTo(
    el,
    { clipPath: 'inset(100% 0 0 0)', scale: 1.12 },
    {
      clipPath: 'inset(0% 0 0 0)',
      scale: 1,
      duration: 1.4,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    },
  )
}

/** Gentle scroll parallax on an element (moves within its frame). */
export function parallax(el: HTMLElement, distance = 60): void {
  if (prefersReducedMotion()) return
  gsap.fromTo(
    el,
    { y: -distance / 2 },
    {
      y: distance / 2,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
}

/**
 * Scroll-scrubbed word fill — words sit dimmed and illuminate one by one
 * as the reader scrolls them through the viewport. The signature
 * editorial move: typography driven by scroll progress, not time.
 */
export function scrubFillWords(el: HTMLElement) {
  if (prefersReducedMotion()) return null
  const split = new SplitText(el, { type: 'words', wordsClass: 'fill-word', mask: 'words' })
  gsap.set(split.words, { opacity: 0.15 })
  return gsap.to(split.words, {
    opacity: 1,
    ease: 'none',
    stagger: 0.055,
    scrollTrigger: {
      trigger: el,
      start: 'top 66%',
      end: 'bottom 46%',
      scrub: 0.55,
    },
  })
}

/** Refresh ScrollTrigger after fonts/layout settle. */
export function refreshAfterLayout(): void {
  const refresh = () => ScrollTrigger.refresh()
  document.fonts?.ready.then(refresh).catch(() => {})
  window.setTimeout(refresh, 250)
}
