import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { getLenis } from '../lib/lenis'

interface Props {
  items: string[]
  /** Alternating visual treatments cycle through this list. */
  variants?: Array<'default' | 'gold' | 'crimson' | 'outline' | 'serif'>
  duration?: number
  reverse?: boolean
}

/**
 * Infinite horizontal marquee — two identical copies of the row sit side
 * by side and the wrapper loops from 0 → ±50% for a seamless cycle.
 * Static (readable) under prefers-reduced-motion.
 */
export default function Marquee({
  items,
  variants = ['default'],
  duration = 38,
  reverse = false,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || prefersReducedMotion()) return

    const tween = gsap.to(wrap, {
      xPercent: reverse ? 50 : -50,
      duration,
      ease: 'none',
      repeat: -1,
    })

    /* Scroll velocity drives the marquee: fast scrolling accelerates it,
       idle returns it to its calm base speed. Lenis is initialised by App
       after children mount, so retry for a frame or two until it exists. */
    const onScroll = (instance: { velocity: number }) => {
      const speed = 1 + Math.min(Math.abs(instance.velocity) / 26, 2.2)
      gsap.to(tween, { timeScale: speed, duration: 0.5, ease: 'power2', overwrite: 'auto' })
    }

    let cancelled = false
    let detach: (() => void) | null = null
    let attempts = 0
    const tryAttach = () => {
      if (cancelled) return
      const lenis = getLenis()
      if (lenis) {
        lenis.on('scroll', onScroll)
        detach = () => lenis.off('scroll', onScroll)
        return
      }
      if (++attempts < 180) requestAnimationFrame(tryAttach)
    }
    requestAnimationFrame(tryAttach)

    return () => {
      cancelled = true
      detach?.()
      tween.kill()
      gsap.set(wrap, { xPercent: 0 })
    }
  }, [duration, reverse])

  const renderRow = (key: string, hidden: boolean) => (
    <div className="marquee__track" key={key} aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span
          key={`${key}-${i}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '3rem' }}
        >
          <span className={`marquee__item marquee__item--${variants[i % variants.length]}`}>
            {item}
          </span>
          <span className="marquee__sep" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  )

  return (
    <div className="marquee">
      <div className="marquee__viewport">
        <div className="marquee__wrap" ref={wrapRef} style={{ display: 'inline-flex' }}>
          {renderRow('a', false)}
          {renderRow('b', true)}
        </div>
      </div>
    </div>
  )
}
