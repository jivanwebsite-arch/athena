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
    duration: 0.8,
    ease: 'expo.out',
    stagger: 0.05,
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
    duration: 0.75,
    ease: 'expo.out',
    stagger: opts.stagger ?? 0.09,
    scrollTrigger: { trigger, start: opts.start ?? 'top 84%', once: true },
  })
}

/**
 * Clip-path reveal for images with a warm light sweep passing over the
 * frame as it opens — the "lamp" motif extended to every image.
 */
export function revealImage(el: HTMLElement) {
  if (prefersReducedMotion()) return null

  /* one-shot sweep element, removed when the reveal completes */
  const sweep = document.createElement('span')
  sweep.className = 'img-sweep'
  sweep.setAttribute('aria-hidden', 'true')
  el.appendChild(sweep)

  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    onComplete: () => sweep.remove(),
  })

  tl.fromTo(
    el,
    { clipPath: 'inset(100% 0 0 0)', scale: 1.12 },
    { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1.4, ease: 'power4.out' },
    0,
  ).fromTo(
    sweep,
    { xPercent: -130 },
    { xPercent: 130, duration: 1.5, ease: 'power2.inOut' },
    0.15,
  )

  return tl
}

/**
 * "The Inscription" — a passing light chisels the letters out of
 * darkness (cumulative left-to-right mask sweep). Distinct treatment
 * from the word-rise house style; used on the largest titles.
 */
export function carveText(el: HTMLElement) {
  if (prefersReducedMotion()) return null
  const w = el.offsetWidth
  if (!w) return null

  const grad = 'linear-gradient(90deg, #000 0 46%, rgba(0,0,0,0) 54%)'
  const size = `${Math.round(w * 2.2)}px 100%`
  const from = `${Math.round(w * 1.12)}px 0`
  const to = `${Math.round(-w * 0.12)}px 0`

  const maskVars = (pos: string) => ({
    maskImage: grad,
    webkitMaskImage: grad,
    maskSize: size,
    webkitMaskSize: size,
    maskRepeat: 'no-repeat',
    webkitMaskRepeat: 'no-repeat',
    maskPosition: pos,
    webkitMaskPosition: pos,
  })

  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  })
  tl.fromTo(el, maskVars(from), {
    ...maskVars(to),
    duration: 1.5,
    ease: 'power3.inOut',
  }).set(el, {
    clearProps:
      'maskImage,webkitMaskImage,maskSize,webkitMaskSize,maskRepeat,webkitMaskRepeat,maskPosition,webkitMaskPosition',
  })
  return tl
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

/** Kicker + subtitle fade-up for page heads (the title itself is carved). */
export function revealPageHead(root: HTMLElement): void {
  if (prefersReducedMotion()) return
  const els = root.querySelectorAll<HTMLElement>('.page-head__kicker, .page-head__sub')
  if (!els.length) return
  gsap.from(els, {
    autoAlpha: 0,
    y: 26,
    duration: 0.75,
    ease: 'expo.out',
    stagger: 0.12,
    delay: 0.15,
  })
}

/** Scroll-triggered fade-in-up for any set of elements (one trigger each). */
export function revealOnScroll(els: ArrayLike<Element>, start = 'top 88%'): void {
  if (prefersReducedMotion()) return
  Array.from(els).forEach((el) => {
    gsap.from(el as HTMLElement, {
      autoAlpha: 0,
      y: 30,
      duration: 0.75,
      ease: 'expo.out',
      scrollTrigger: { trigger: el as HTMLElement, start, once: true },
    })
  })
}
