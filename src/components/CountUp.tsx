import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

interface Props {
  value: number
  /** Pad to this many digits ("07") for the editorial figure look. */
  pad?: number
  decimals?: number
  duration?: number
}

/**
 * Scroll-triggered count-up figure — the number rolls from 0 to its
 * value the first time it enters the viewport. Static final value
 * under prefers-reduced-motion.
 */
export default function CountUp({ value, pad = 0, decimals = 0, duration = 1.6 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const fmt = (v: number) => {
      const s = v.toFixed(decimals)
      return pad > 0 ? s.padStart(pad, '0') : s
    }

    if (prefersReducedMotion()) {
      el.textContent = fmt(value)
      return
    }

    const obj = { v: 0 }
    el.textContent = fmt(0)
    const tween = gsap.to(obj, {
      v: value,
      duration,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = fmt(obj.v)
      },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })

    return () => {
      const st = (tween as unknown as { scrollTrigger?: { kill(): void } }).scrollTrigger
      st?.kill()
      tween.kill()
    }
  }, [value, pad, decimals, duration])

  return <span ref={ref} className="stat__figure" />
}
