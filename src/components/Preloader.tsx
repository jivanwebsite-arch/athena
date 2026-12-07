import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { askane } from '../content/askane'

interface Props {
  onDone: () => void
}

/** Écran de chargement — monogramme Askane + barre de progression. */
export default function Preloader({ onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const fired = useRef(false)

  const finish = () => {
    if (fired.current || !rootRef.current) return
    fired.current = true
    const el = rootRef.current

    if (prefersReducedMotion()) {
      gsap.to(el, {
        autoAlpha: 0,
        duration: 0.4,
        onComplete: () => {
          el.remove()
          onDone()
        },
      })
      return
    }

    gsap
      .timeline({
        onComplete: () => {
          el.remove()
          onDone()
        },
      })
      .to('.preloader__mark .char', {
        yPercent: -120,
        duration: 0.6,
        stagger: 0.03,
        ease: 'power3.in',
      })
      .to(
        el,
        { yPercent: -100, duration: 0.8, ease: 'power4.inOut' },
        '-=0.25',
      )
  }

  useGSAP(
    () => {
      const skip = () => finish()
      window.addEventListener('keydown', skip, { once: true })
      window.addEventListener('pointerdown', skip, { once: true })

      if (prefersReducedMotion()) {
        const t = window.setTimeout(finish, 400)
        return () => {
          window.clearTimeout(t)
          window.removeEventListener('keydown', skip)
          window.removeEventListener('pointerdown', skip)
        }
      }

      const chars = rootRef.current?.querySelectorAll('.char') ?? []
      gsap.set(chars, { yPercent: 115 })
      const counter = { v: 0 }

      const tl = gsap.timeline()

      tl.to(chars, { yPercent: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out' }, 0)
        .to(
          '.preloader__bar-fill',
          { scaleX: 1, duration: 1.5, ease: 'power2.inOut' },
          0.1,
        )
        .to(
          counter,
          {
            v: 100,
            duration: 1.5,
            ease: 'power2.inOut',
            onUpdate: () => {
              const el = rootRef.current?.querySelector('.preloader__count')
              if (el) el.textContent = `${Math.round(counter.v)}%`
            },
          },
          0.1,
        )
        .add(finish, '+=0.15')

      return () => {
        tl.kill()
        window.removeEventListener('keydown', skip)
        window.removeEventListener('pointerdown', skip)
      }
    },
    { scope: rootRef },
  )

  return (
    <div className="preloader" ref={rootRef} role="status" aria-label="Chargement">
      <div className="preloader__mark" aria-hidden="true">
        {askane.wordmark.replace('®', '').split('').map((ch, i) => (
          <span className="char" key={i}>
            {ch}
          </span>
        ))}
      </div>
      <div className="preloader__bar">
        <div className="preloader__bar-fill" />
      </div>
      <span className="preloader__count">0%</span>
    </div>
  )
}
