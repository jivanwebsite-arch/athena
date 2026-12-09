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

/**
 * SECTION 1 · Cinematic hero — the marble Athena emerges from darkness,
 * monumental typography assembles around her, layered parallax depth.
 */
export default function HeroSection() {
  const rootRef = useRef<HTMLElement>(null)
  const featured = articles.find((a) => a.featured) ?? articles[0]

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()

      /* ── Entrance: sculpture emerges from the void ── */
      if (!reduced) {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

        tl.fromTo(
          '.hero__img-wrap',
          { autoAlpha: 0, scale: 1.1 },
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
        tl.fromTo('.hero__lamp', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: 'power1.inOut' }, 1.15)
        tl.fromTo('.hero__scroll', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.6)
      }

      /* ── Scroll: layered depth (image drifts, type lifts away) ── */
      if (!reduced) {
        gsap.to('.hero__img', {
          yPercent: 10,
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

      /* ── Mouse parallax: the sculpture breathes with the cursor ── */
      if (!reduced && !isCoarsePointer()) {
        const wrap = rootRef.current?.querySelector<HTMLElement>('.hero__img-wrap')
        const content = rootRef.current?.querySelector<HTMLElement>('.hero__content')
        const glow = rootRef.current?.querySelector<HTMLElement>('.hero__glow')
        if (wrap && content) {
          const wx = gsap.quickTo(wrap, 'x', { duration: 0.9, ease: 'power3' })
          const wy = gsap.quickTo(wrap, 'y', { duration: 0.9, ease: 'power3' })
          const wry = gsap.quickTo(wrap, 'rotationY', { duration: 1.1, ease: 'power3' })
          const wrx = gsap.quickTo(wrap, 'rotationX', { duration: 1.1, ease: 'power3' })
          const cx = gsap.quickTo(content, 'x', { duration: 0.9, ease: 'power3' })
          const cy = gsap.quickTo(content, 'y', { duration: 0.9, ease: 'power3' })
          const gx = glow ? gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power3' }) : null
          const gy = glow ? gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power3' }) : null

          /* The Lamp: page-space target (hero starts at page top, so
             clientY + scrollY === position inside the stage). */
          const stage = rootRef.current?.querySelector<HTMLElement>('.hero__stage')
          let tx = window.innerWidth * 0.66
          let ty = window.innerHeight * 0.36
          let lx = tx
          let ly = ty
          let raf = 0
          const tick = () => {
            lx += (tx - lx) * 0.08
            ly += (ty - ly) * 0.08
            stage?.style.setProperty('--lx', `${lx.toFixed(1)}px`)
            stage?.style.setProperty('--ly', `${ly.toFixed(1)}px`)
            raf = requestAnimationFrame(tick)
          }
          raf = requestAnimationFrame(tick)

          const onMove = (e: MouseEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5
            const ny = e.clientY / window.innerHeight - 0.5
            wx(nx * -22)
            wy(ny * -14)
            wry(nx * 7)
            wrx(ny * -5)
            cx(nx * 12)
            cy(ny * 8)
            gx?.(nx * 34)
            gy?.(ny * 22)
            tx = e.clientX
            ty = e.clientY + window.scrollY
          }
          window.addEventListener('mousemove', onMove, { passive: true })
          return () => {
            cancelAnimationFrame(raf)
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
        <div className="hero__img-wrap">
          <div className="hero__img-breath">
            <img
              className="hero__img"
              src="img/athena/hero.jpg"
              alt=""
              fetchPriority="high"
              decoding="async"
            />
            {/* "The Lamp" — a bright copy of the sculpture revealed only
                where the reader's light falls (see .hero__img--lit). */}
            <img
              className="hero__img hero__img--lit"
              src="img/athena/hero.jpg"
              alt=""
              aria-hidden="true"
              decoding="async"
            />
          </div>
        </div>
        <div className="hero__glow" />
        <div className="hero__vignette" />
        <span className="hero__lamp" aria-hidden="true" />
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
