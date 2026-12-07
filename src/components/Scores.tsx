import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { askane } from '../content/askane'

const R = 50
const C = 2 * Math.PI * R

/** Anneaux Lighthouse (orange→rose) + compteurs animés au scroll. */
export default function Scores() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const bars = rootRef.current?.querySelectorAll<SVGCircleElement>('.score__bar') ?? []
      const values = rootRef.current?.querySelectorAll<HTMLElement>('.score__value') ?? []

      bars.forEach((bar, i) => {
        const target = askane.scores.items[i]?.value ?? 0
        const offset = C * (1 - target / 100)

        if (prefersReducedMotion()) {
          gsap.set(bar, { strokeDashoffset: offset })
          if (values[i]) values[i].textContent = String(target)
          return
        }

        const counter = { v: 0 }
        gsap.to(bar, {
          strokeDashoffset: offset,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 72%', once: true },
          delay: i * 0.12,
        })
        gsap.to(counter, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          delay: i * 0.12,
          scrollTrigger: { trigger: rootRef.current, start: 'top 72%', once: true },
          onUpdate: () => {
            if (values[i]) values[i].textContent = String(Math.round(counter.v))
          },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section className="section scores" aria-labelledby="scores-title">
      <div className="scores__inner">
        <div className="reveal">
          <h2 className="scores__title" id="scores-title">
            {askane.scores.title}
          </h2>
          <p className="scores__sub">{askane.scores.sub}</p>
        </div>

        <div className="scores__grid">
          {askane.scores.items.map((s) => (
            <div className="score reveal" key={s.label}>
              <div className="score__ring">
                <svg viewBox="0 0 110 110" role="img" aria-label={`${s.label} : ${s.value}`}>
                  <defs>
                    <linearGradient id={`grad-${s.label.replace(/\s/g, '')}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ff8a3d" />
                      <stop offset="100%" stopColor="#ff4fa0" />
                    </linearGradient>
                  </defs>
                  <circle className="score__track" cx="55" cy="55" r={R} />
                  <circle
                    className="score__bar"
                    cx="55"
                    cy="55"
                    r={R}
                    stroke={`url(#grad-${s.label.replace(/\s/g, '')})`}
                    strokeDasharray={C}
                    strokeDashoffset={C}
                  />
                </svg>
                <span className="score__value" aria-hidden="true">
                  0
                </span>
              </div>
              <span className="score__label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
