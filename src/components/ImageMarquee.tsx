import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { getLenis } from '../lib/lenis'

interface Props {
  images: Array<{ src: string; alt: string }>
  duration?: number
}

/**
 * Infinite band of story covers — the Hotpress-style image marquee.
 * Two identical rows loop 0 → ±50%; scroll velocity accelerates it.
 * Static (and single-row) under prefers-reduced-motion.
 */
export default function ImageMarquee({ images, duration = 55 }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || prefersReducedMotion()) return

    const tween = gsap.to(wrap, {
      xPercent: -50,
      duration,
      ease: 'none',
      repeat: -1,
    })

    /* fast scrolling accelerates the band, idle returns to base speed */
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
  }, [duration])

  const renderRow = (key: string, hidden: boolean) => (
    <div className="marquee__track imgmarq__track" key={key} aria-hidden={hidden || undefined}>
      {images.map((img, i) => (
        <figure className="imgmarq__tile" key={`${key}-${i}`}>
          <img src={img.src} alt={hidden ? '' : img.alt} loading="lazy" decoding="async" />
        </figure>
      ))}
    </div>
  )

  return (
    <div className="marquee imgmarq">
      <div className="marquee__viewport">
        <div className="marquee__wrap" ref={wrapRef} style={{ display: 'inline-flex' }}>
          {renderRow('a', false)}
          {renderRow('b', true)}
        </div>
      </div>
    </div>
  )
}
