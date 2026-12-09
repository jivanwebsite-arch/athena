import { useRef } from 'react'
import {
  gsap,
  useGSAP,
  SplitText,
  prefersReducedMotion,
  isCoarsePointer,
} from '../lib/gsap'
import { site } from '../content/site'
import { articles } from '../content/articles'
import { Link } from '../lib/router'
import GlassScene from '../components/GlassScene'

/**
 * SECTION 1 · Neo-glass hero — a WebGL crystal floats in a neon void,
 * monumental grotesk typography assembles around it, layered parallax depth.
 */
export default function HeroSection() {
  const rootRef = useRef<HTMLElement>(null)
  const featured = articles.find((a) => a.featured) ?? articles[0]

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()

      /* ── Entrance: the crystal fades up from the void ── */
      if (!reduced) {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

        /* the frame closes in — widescreen letterbox */
        tl.fromTo(
          '.hero__letterbox-bar',
          { scaleY: 0 },
          { scaleY: 1, duration: 1.1, stagger: 0.12, ease: 'power3.inOut' },
          0,
        )

        tl.fromTo(
          '.hero__canvas, .hero__orbs',
          { autoAlpha: 0, scale: 1.06 },
          { autoAlpha: 1, scale: 1, duration: 2.1, ease: 'power2.out' },
          0,
        )
        tl.fromTo(
          '.hero__glow',
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 2.4, ease: 'power1.inOut' },
          0.4,
        )

        const titleEl = rootRef.current?.querySelector('.hero__title')
        if (titleEl) {
          const chars = new SplitText(titleEl, {
            type: 'chars',
            charsClass: 'char',
            mask: 'chars',
          })
          tl.from(
            chars.chars,
            { yPercent: 118, duration: 1.2, stagger: 0.035, ease: 'expo.out' },
            0.35,
          )
        }

        /* a light passes across the wordmark once, on arrival */
        tl.fromTo(
          '.hero__sheen',
          { xPercent: -160 },
          { xPercent: 320, duration: 1.3, ease: 'power2.inOut' },
          1.5,
        )

        tl.fromTo(
          '.hero__eyebrow',
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 1.05, ease: 'power3.inOut' },
          0.7,
        )
        tl.fromTo(
          '.hero__line, .hero__statement, .hero__side-phrase, .hero__cta',
          { autoAlpha: 0, y: 34 },
          { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 },
          0.95,
        )
        tl.fromTo('.hero__scroll', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.6)
      }

      /* ── Scroll: layered depth (scene drifts, type lifts away) ── */
      if (!reduced) {
        gsap.to('.hero__canvas', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
        gsap.to('.hero__title', {
          scale: 1.07,
          transformOrigin: '0% 100%',
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
        gsap.to('.hero__content', {
          y: -70,
          autoAlpha: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom 30%',
            scrub: true,
          },
        })
        gsap.to('.hero__glow', {
          y: 90,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }

      /* ── Mouse parallax: type and neon drift with the cursor ── */
      if (!reduced && !isCoarsePointer()) {
        const content = rootRef.current?.querySelector<HTMLElement>('.hero__content')
        const glow = rootRef.current?.querySelector<HTMLElement>('.hero__glow')
        const orbs = rootRef.current?.querySelector<HTMLElement>('.hero__orbs')
        if (content) {
          const cx = gsap.quickTo(content, 'x', { duration: 0.9, ease: 'power3' })
          const cy = gsap.quickTo(content, 'y', { duration: 0.9, ease: 'power3' })
          const gx = glow ? gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power3' }) : null
          const gy = glow ? gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power3' }) : null
          const ox = orbs ? gsap.quickTo(orbs, 'x', { duration: 1.6, ease: 'power3' }) : null
          const oy = orbs ? gsap.quickTo(orbs, 'y', { duration: 1.6, ease: 'power3' }) : null

          const onMove = (e: MouseEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5
            const ny = e.clientY / window.innerHeight - 0.5
            cx(nx * 12)
            cy(ny * 8)
            gx?.(nx * 34)
            gy?.(ny * 22)
            ox?.(nx * -18)
            oy?.(ny * -12)
          }
          window.addEventListener('mousemove', onMove, { passive: true })
          return () => {
            window.removeEventListener('mousemove', onMove)
          }
        }
      }
    },
    { scope: rootRef },
  )

  return (
    <section className="hero" id="top" ref={rootRef} aria-label="Introduction">
      <div className="hero__stage" aria-hidden="true">
        <GlassScene />
        <div className="hero__orbs">
          <span className="hero__orb hero__orb--violet" />
          <span className="hero__orb hero__orb--cyan" />
        </div>
        <div className="hero__glow" />
        <div className="hero__vignette" />
      </div>

      {/* widescreen frame — bars slide in like a film opening */}
      <div className="hero__letterbox" aria-hidden="true">
        <span className="hero__letterbox-bar hero__letterbox-bar--top" />
        <span className="hero__letterbox-bar hero__letterbox-bar--bottom" />
      </div>

      <p className="hero__side-phrase" aria-hidden="true">
        <strong>Minerva</strong> keeps the night watch —
        <br />
        the owl sees where the lamp cannot reach.
      </p>

      <div className="hero__content">
        <div className="hero__eyebrow">
          <span>Issue Nº I · Independent digital journal · Est. MMXXVI</span>
        </div>
        <div className="hero__title-wrap">
          <h1 className="hero__title">
            ATHENA<span className="hero__dot">.</span>
          </h1>
          <span className="hero__sheen-clip" aria-hidden="true">
            <span className="hero__sheen" />
          </span>
        </div>
        <div className="hero__lines">
          <p className="hero__line">
            <strong>{site.heroLine1}</strong>
          </p>
          <p className="hero__line">{site.heroLine2}</p>
        </div>
        <p className="hero__statement">{site.heroStatement}</p>
        <div className="hero__cta">
          <Link
            to={`/article/${featured.slug}`}
            className="btn btn--gold"
            data-magnetic="0.16"
            data-cursor="READ"
          >
            {site.heroCtaFeatured}
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </Link>
          <Link to="/stories" className="btn btn--ghost" data-magnetic="0.1" data-cursor="BROWSE">
            {site.heroCtaBrowse}
          </Link>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </div>
    </section>
  )
}
