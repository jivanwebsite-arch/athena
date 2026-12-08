import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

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
    return () => {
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
