import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { scrollToTarget, getLenis } from '../lib/lenis'

const chapters = [
  { id: 'top', num: 'I', name: 'Overture' },
  { id: 'intro', num: 'II', name: 'Manifesto' },
  { id: 'featured', num: 'III', name: 'The Feature' },
  { id: 'latest', num: 'IV', name: 'Stories' },
  { id: 'topics', num: 'V', name: 'Topics' },
  { id: 'philosophy', num: 'VI', name: 'Philosophy' },
  { id: 'tenets', num: 'VII', name: 'Tenets' },
]

/**
 * "The Chronicle Rail" — a fixed chapter rail (I–VII) with a drawing
 * progress line, chapter names on hover and click-to-travel navigation.
 * The connective tissue of the homepage: one continuous narrative,
 * seven chapters, one line.
 */
export default function ChapterRail() {
  const rootRef = useRef<HTMLElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const fill = fillRef.current
      if (fill && !prefersReducedMotion()) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.4,
            },
          },
        )
      }

      chapters.forEach((c) => {
        const section = document.getElementById(c.id)
        const item = rootRef.current?.querySelector<HTMLElement>(`[data-chapter="${c.id}"]`)
        if (!section || !item) return
        ScrollTrigger.create({
          trigger: section,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => item.classList.toggle('is-active', self.isActive),
        })
      })
    },
    { scope: rootRef },
  )

  const travel = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    if (prefersReducedMotion() || !getLenis()) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' })
    } else {
      scrollToTarget(el, -24)
    }
  }

  return (
    <nav className="rail" ref={rootRef} aria-label="Chronicle chapters">
      <span className="rail__label" aria-hidden="true">
        Chronicle
      </span>
      <div className="rail__track" aria-hidden="true">
        <div className="rail__fill" ref={fillRef} />
      </div>
      <ul className="rail__list">
        {chapters.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className="rail__item"
              data-chapter={c.id}
              onClick={() => travel(c.id)}
              aria-label={`Chapter ${c.num} — ${c.name}`}
            >
              <span className="rail__num">{c.num}</span>
              <span className="rail__name">{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
