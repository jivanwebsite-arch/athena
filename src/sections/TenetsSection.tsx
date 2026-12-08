import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { tenets } from '../content/site'
import { Link } from '../lib/router'

/**
 * Pinned horizontal interlude — three classical tenets slide past as the
 * reader scrolls (scrub), closing with a call to read the journal.
 * Mobile / reduced-motion: native horizontal snap-scroll, no pinning.
 */
export default function TenetsSection() {
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const section = rootRef.current
      const track = trackRef.current
      if (!section || !track) return

      if (prefersReducedMotion()) {
        section.classList.add('is-plain')
        return
      }

      const mm = gsap.matchMedia()

      mm.add('(min-width: 64rem)', () => {
        section.classList.remove('is-plain')
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onEnter: () => {
              gsap.fromTo(
                '.horizon__panel > *',
                { y: 56, autoAlpha: 0 },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.95,
                  stagger: 0.09,
                  ease: 'power3.out',
                  overwrite: 'auto',
                },
              )
            },
          },
        })
        return () => {
          tween.scrollTrigger?.kill()
          tween.kill()
          gsap.set(track, { x: 0 })
        }
      })

      mm.add('(max-width: 63.9375rem)', () => {
        section.classList.add('is-plain')
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <section className="horizon" id="tenets" ref={rootRef} aria-label="Classical tenets">
      <div className="horizon__track" ref={trackRef}>
        {tenets.map((t, i) => (
          <article className="horizon__panel" key={t.latin}>
            {i === 0 ? <span className="horizon__hint">Swipe →</span> : null}
            <div className="horizon__text">
              <span className="horizon__index">
                {String(i + 1).padStart(2, '0')} / {String(tenets.length).padStart(2, '0')}
              </span>
              <h2 className="horizon__latin">{t.latin}</h2>
              <p className="horizon__en">{t.en}</p>
              <p className="horizon__note">{t.note}</p>
            </div>
            <div className="horizon__media" data-cursor="EXPLORE">
              <img src={t.image} alt={t.alt} loading="lazy" decoding="async" />
            </div>
          </article>
        ))}

        <article className="horizon__panel horizon__panel--cta">
          <div className="horizon__text">
            <span className="horizon__index">04 / 04</span>
            <h2 className="horizon__latin horizon__latin--cta">
              STAY
              <br />
              CURIOUS.
            </h2>
            <p className="horizon__en">The journal continues.</p>
            <Link to="/stories" className="btn btn--gold" data-magnetic data-cursor="READ">
              Browse all stories <span className="btn__arrow">→</span>
            </Link>
          </div>
          <div className="horizon__media horizon__media--ornament" aria-hidden="true">
            <span className="horizon__glyph">✦</span>
          </div>
        </article>
      </div>
    </section>
  )
}
