import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { projects, site } from '../../content/site'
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

export default function Hero({ ready, onActiveSection, reducedMotion }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const nameRef = useRef<HTMLHeadingElement>(null)

  useSectionTracking('home', onActiveSection)

  /* Initial states + scroll parallax ----------------------------------- */
  useGSAP(
    () => {
      if (reducedMotion) return

      gsap.set(nameRef.current?.querySelectorAll('.char') ?? [], {
        yPercent: 118,
      })
      gsap.set(
        [
          '.hero__eyebrow',
          '.hero__role-row',
          '.hero__statement',
          '.hero__ctas',
          '.hero__foot',
        ],
        { autoAlpha: 0, y: 28 },
      )
      gsap.set('.hero__eyebrow-line', { scaleX: 0 })
      gsap.set('.hero__frame', { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set('.hero__frame-offset', { autoAlpha: 0, scale: 0.95 })
      gsap.set('.hero__availability', { autoAlpha: 0, y: 20 })
      gsap.set('.hero__portrait', { scale: 1.16 })

      /* Parallax as the hero exits */
      const parallax = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      parallax
        .to('.hero__portrait', { yPercent: 16, ease: 'none' }, 0)
        .to('.hero__name', { yPercent: -8, ease: 'none' }, 0)
        .to('.hero__statement', { yPercent: -28, ease: 'none' }, 0)
        .to('.hero__visual', { yPercent: -6, ease: 'none' }, 0)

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

      const chars = nameRef.current?.querySelectorAll('.char') ?? []

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.to('.hero__eyebrow-line', { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0)
        .to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.12)
        .to(chars, { yPercent: 0, duration: 1.2, stagger: 0.045 }, 0.18)
        .to(
          '.hero__frame',
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.55, ease: 'power4.inOut' },
          0.22,
        )
        .to('.hero__portrait', { scale: 1, duration: 2, ease: 'power3.out' }, 0.22)
        .to('.hero__frame-offset', { autoAlpha: 1, scale: 1, duration: 1, ease: 'power3.out' }, 1)
        .to('.hero__role-row', { autoAlpha: 1, y: 0, duration: 0.9 }, 0.75)
        .to('.hero__statement', { autoAlpha: 1, y: 0, duration: 0.95 }, 0.9)
        .to('.hero__ctas', { autoAlpha: 1, y: 0, duration: 0.9 }, 1.05)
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
      <div className="hero__grid">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <span className="hero__eyebrow-line" aria-hidden="true" />
            <span className="label label--gold">
              Creative Portfolio — MMXXVI
            </span>
          </div>

          <h1 className="hero__name" ref={nameRef}>
            <span className="line">
              <span className="line-inner">{chars(site.name.split(' ')[0], 'a')}</span>
            </span>
            <span className="line">
              <span className="line-inner name-accent">
                {chars(site.name.split(' ').slice(1).join(' '), 'b')}
              </span>
            </span>
          </h1>

          <div className="hero__role-row">
            <span className="hero__role">{site.role}</span>
            <span className="hero__role-sep" aria-hidden="true" />
            <span className="hero__location">{site.location}</span>
          </div>

          <p className="hero__statement">
            {site.statement.map((part, i) =>
              i === 1 ? <em key={i}>{part}</em> : part,
            )}
          </p>

          <div className="hero__ctas">
            <button
              type="button"
              className="btn-line btn-solid"
              data-cursor="link"
              onClick={() => scrollToTarget('#work')}
            >
              <span>Selected work</span>
              <span aria-hidden="true">↓</span>
            </button>
            <a
              className="btn-line"
              href={`mailto:${site.email}`}
              data-cursor="link"
            >
              <span>Start a project</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__frame">
            <WebGLPortrait src="img/portrait.jpg" alt={`${site.name}, ${site.role}`} />
          </div>
          <span className="hero__frame-offset" aria-hidden="true" />
          <div className="hero__availability">
            <span className="hero__availability-dot" aria-hidden="true" />
            <span>{site.availability}</span>
          </div>
        </div>
      </div>

      <div className="hero__foot">
        <div className="hero__scroll-cue">
          <span className="hero__scroll-line" aria-hidden="true" />
          <span>Scroll to explore</span>
        </div>
        <div className="hero__foot-meta">
          <span>
            Selected work
            <strong>
              {String(projects.length).padStart(2, '0')} Projects — 2024/26
            </strong>
          </span>
          <span>
            Local time
            <strong>{site.timezone.split('/').pop()?.replace('_', ' ')}</strong>
          </span>
        </div>
      </div>
    </section>
  )
}
