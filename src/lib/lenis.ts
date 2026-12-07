import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

/**
 * Single Lenis instance shared across the app.
 * When reduced motion is preferred we simply never start smooth scrolling —
 * every scroll interaction falls back to native behaviour.
 */
let lenis: Lenis | null = null
let tickerCallback: ((time: number) => void) | null = null

export function initLenis(): Lenis | null {
  if (lenis) return lenis
  if (prefersReducedMotion()) return null

  lenis = new Lenis({
    lerp: 0.095,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  })

  lenis.on('scroll', ScrollTrigger.update)

  tickerCallback = (time: number) => {
    lenis?.raf(time * 1000)
  }
  gsap.ticker.add(tickerCallback)
  gsap.ticker.lagSmoothing(0)

  return lenis
}

export function getLenis(): Lenis | null {
  return lenis
}

export function stopScroll(): void {
  lenis?.stop()
}

export function startScroll(): void {
  lenis?.start()
}

/** Smoothly scroll to a selector, element or absolute offset. */
export function scrollToTarget(
  target: string | number | HTMLElement,
  offset = 0,
): void {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.6 })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
  } else if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
  } else {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}

export function destroyLenis(): void {
  if (tickerCallback) gsap.ticker.remove(tickerCallback)
  lenis?.destroy()
  lenis = null
  tickerCallback = null
}
