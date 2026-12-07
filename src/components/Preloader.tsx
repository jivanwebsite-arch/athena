import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { startScroll, stopScroll } from '../lib/lenis'
import { site } from '../content/site'

interface Props {
  onComplete: () => void
  reducedMotion: boolean
}

/**
 * Cinematic opening: counter + name reveal, then a curtain lift that
 * hands off to the hero entrance timeline.
 */
export default function Preloader({ onComplete, reducedMotion }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLDivElement>(null)
  const roleRef = useRef<HTMLSpanElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const percentRef = useRef<HTMLSpanElement>(null)
  const exitingRef = useRef(false)
  const doneRef = useRef(false)

  const finish = () => {
    if (exitingRef.current) return
    exitingRef.current = true

    if (reducedMotion) {
      gsap.to(rootRef.current, {
        autoAlpha: 0,
        duration: 0.35,
        onComplete: () => {
          rootRef.current?.remove()
          if (!doneRef.current) {
            doneRef.current = true
            startScroll()
            onComplete()
          }
        },
      })
      return
    }

    // Signal the hero entrance just before the curtain starts lifting
    if (!doneRef.current) {
      doneRef.current = true
      startScroll()
      onComplete()
    }

    gsap
      .timeline({
        onComplete: () => rootRef.current?.remove(),
      })
      .to(
        rootRef.current,
        {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1.05,
          ease: 'power4.inOut',
        },
        0,
      )
      .to(
        rootRef.current,
        {
          yPercent: -6,
          duration: 1.05,
          ease: 'power4.inOut',
        },
        0,
      )
  }

  useGSAP(
    () => {
      stopScroll()

      if (reducedMotion) {
        const t = window.setTimeout(finish, 250)
        return () => window.clearTimeout(t)
      }

      const chars = nameRef.current?.querySelectorAll('.char') ?? []
      const counter = { value: 0 }

      const tl = gsap.timeline({
        delay: 0.15,
        onComplete: finish,
      })

      tl.to(
        chars,
        {
          y: 0,
          duration: 1,
          ease: 'power4.out',
          stagger: 0.035,
        },
        0,
      )
        .to(
          roleRef.current,
          { opacity: 1, duration: 0.8, ease: 'power2.out' },
          0.55,
        )
        .to(
          fillRef.current,
          { scaleX: 1, duration: 1.7, ease: 'power2.inOut' },
          0.1,
        )
        .to(
          counter,
          {
            value: 100,
            duration: 1.7,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (percentRef.current) {
                percentRef.current.textContent = String(
                  Math.round(counter.value),
                )
              }
            },
          },
          0.1,
        )

      const skip = () => {
        if (!exitingRef.current) tl.progress(1)
      }
      window.addEventListener('click', skip, { once: true })
      window.addEventListener('keydown', skip, { once: true })

      return () => {
        window.removeEventListener('click', skip)
        window.removeEventListener('keydown', skip)
        tl.kill()
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  const letters = site.name.split('')

  return (
    <div
      ref={rootRef}
      className="preloader"
      aria-hidden="true"
      style={{ clipPath: 'inset(0 0 0 0)' }}
    >
      <div className="preloader__top">
        <span className="preloader__monogram">{site.monogram}</span>
        <span className="label">Portfolio — 2026</span>
      </div>

      <div className="preloader__center">
        <div className="preloader__name" ref={nameRef}>
          {letters.map((ch, i) => (
            <span className="char" key={`${ch}-${i}`} style={{ transform: 'translateY(110%)' }}>
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
        <span className="preloader__role" ref={roleRef}>
          {site.role}
        </span>
      </div>

      <div className="preloader__bottom">
        <div className="preloader__bar">
          <div className="preloader__bar-fill" ref={fillRef} />
        </div>
        <div className="preloader__meta">
          <span className="preloader__percent">
            <span ref={percentRef}>0</span>
            <span className="gold">%</span>
          </span>
          <span className="preloader__hint">Loading experience</span>
        </div>
      </div>
    </div>
  )
}
