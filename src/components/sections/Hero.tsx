import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { site } from '../../content/site'
import { scrollToTarget } from '../../lib/lenis'
import WebGLPortrait from '../WebGLPortrait'

interface Props {
  ready: boolean
  onActiveSection: (id: string) => void
  reducedMotion: boolean
}

function chars(text: string, keyPrefix: string) {
  return text.split('').map((ch, i) => (
    <span className="char" key={`${keyPrefix}-${i}`}>
      {ch === ' ' ? '\u00A0' : ch}
    </span>
  ))
}

/**
 * Askane-style hero: full-screen media, eyebrow, giant two-beat headline,
 * statement, dual pill CTAs, tertiary icon link — adapted to Noir Champagne.
 */
export default function Hero({ ready, onActiveSection, reducedMotion }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useSectionTracking('home', onActiveSection)

  /* Initial states + exit parallax ------------------------------------- */
  useGSAP(
    () => {
      if (reducedMotion) return

      gsap.set(titleRef.current?.querySelectorAll('.char') ?? [], {
        yPercent: 118,
      })
      gsap.set(
        [
          '.hero__eyebrow',
          '.hero__statement',
          '.hero__ctas',
          '.hero__link',
          '.hero__foot',
        ],
        { autoAlpha: 0, y: 28 },
      )
      gsap.set('.hero__eyebrow-line', { scaleX: 0 })
      gsap.set('.hero__media', { clipPath: 'inset(0% 0% 100% 0%)' })
      gsap.set('.hero__availability', { autoAlpha: 0, y: 20 })
      gsap.set('.hero__portrait', { scale: 1.24 })

      /* Parallax as the hero exits — portrait keeps a resting zoom so the
         full-bleed media never reveals an edge while drifting. */
      const parallax = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      parallax
        .to('.hero__portrait', { yPercent: 5, ease: 'none' }, 0)
        .to('.hero__copy', { yPercent: -10, ease: 'none' }, 0)

      return () => {
        parallax.scrollTrigger?.kill()
        parallax.kill()
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  /* Entrance — plays once the preloader hands off ------------------------ */
  useGSAP(
    () => {
      if (!ready || reducedMotion) return

      const chars = titleRef.current?.querySelectorAll('.char') ?? []

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.to('.hero__eyebrow-line', { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0)
        .to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.12)
        .to(chars, { yPercent: 0, duration: 1.2, stagger: 0.045 }, 0.18)
        .to(
          '.hero__media',
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.55, ease: 'power4.inOut' },
          0.22,
        )
        .to('.hero__portrait', { scale: 1.12, duration: 2, ease: 'power3.out' }, 0.22)
        .to('.hero__statement', { autoAlpha: 1, y: 0, duration: 0.95 }, 0.9)
        .to('.hero__ctas', { autoAlpha: 1, y: 0, duration: 0.9 }, 1.05)
        .to('.hero__link', { autoAlpha: 1, y: 0, duration: 0.85 }, 1.2)
        .to('.hero__foot', { autoAlpha: 1, y: 0, duration: 0.95 }, 1.15)
        .to('.hero__availability', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 1.25)

      return () => {
        tl.kill()
      }
    },
    { scope: rootRef, dependencies: [ready, reducedMotion] },
  )

  return (
    <section className="hero" id="home" ref={rootRef} aria-label="Introduction">
      {/* Full-bleed hero media */}
      <div className="hero__media" data-cursor-zone="hero">
        <WebGLPortrait src="img/portrait.jpg" alt={`${site.name}, ${site.role}`} />
        <span className="hero__scrim" aria-hidden="true" />
      </div>

      <div className="hero__grid">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <span className="hero__eyebrow-line" aria-hidden="true" />
            <span className="label label--gold">{site.hero.eyebrow}</span>
          </div>

          <h1 className="hero__title" ref={titleRef}>
            <span className="line">
              <span className="line-inner">{chars(site.hero.titleLine1, 'a')}</span>
            </span>
            <span className="line">
              <span className="line-inner title-accent">
                {chars(site.hero.titleLine2, 'b')}
              </span>
            </span>
          </h1>

          <p className="hero__statement">
            {site.statement.map((part, i) =>
              i === 1 ? <em key={i}>{part}</em> : part,
            )}
          </p>

          <div className="hero__ctas">
            <a
              className="btn-line btn-solid"
              href={`mailto:${site.email}`}
              data-cursor="link"
            >
              <span>Start a project</span>
              <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              className="btn-line"
              data-cursor="link"
              onClick={() => scrollToTarget('#work')}
            >
              <span>Selected work</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <a
            className="hero__link"
            href="#about"
            data-cursor="link"
            onClick={(e) => {
              e.preventDefault()
              scrollToTarget('#about')
            }}
          >
            <span className="hero__link-icon" aria-hidden="true">↓</span>
            <span>Discover the atelier</span>
          </a>
        </div>

        <div className="hero__foot">
          <div className="hero__scroll-cue">
            <span className="hero__scroll-line" aria-hidden="true" />
            <span>Scroll to explore</span>
          </div>
          <div className="hero__availability">
            <span className="hero__availability-dot" aria-hidden="true" />
            <span>{site.availability}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
