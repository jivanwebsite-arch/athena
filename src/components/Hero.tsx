import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { askane, icons } from '../content/askane'
import { scrollToTarget } from '../lib/lenis'

interface Props {
  ready: boolean
  reducedMotion: boolean
}

function chars(text: string, prefix: string) {
  return text.split('').map((ch, i) => (
    <span className="char" key={`${prefix}-${i}`}>
      {ch === ' ' ? '\u00A0' : ch}
    </span>
  ))
}

export default function Hero({ ready, reducedMotion }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      if (reducedMotion) return

      gsap.set(titleRef.current?.querySelectorAll('.char') ?? [], {
        yPercent: 115,
      })
      gsap.set(
        ['.hero__eyebrow', '.hero__sub', '.hero__ctas', '.hero__showreel'],
        { autoAlpha: 0, y: 26 },
      )
      gsap.set('.hero__img', { scale: 1.12 })
      gsap.set('.hero__media', { clipPath: 'inset(0% 0% 100% 0%)' })

      const drift = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
      drift
        .to('.hero__img', { yPercent: 6, ease: 'none' }, 0)
        .to('.hero__inner', { yPercent: -8, ease: 'none' }, 0)

      return () => {
        drift.scrollTrigger?.kill()
        drift.kill()
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  useGSAP(
    () => {
      if (!ready || reducedMotion) return

      const chars = titleRef.current?.querySelectorAll('.char') ?? []
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.to(
        '.hero__media',
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' },
        0,
      )
        .to('.hero__img', { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
        .to('.hero__eyebrow', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.35)
        .to(chars, { yPercent: 0, duration: 1.05, stagger: 0.028 }, 0.45)
        .to('.hero__sub', { autoAlpha: 1, y: 0, duration: 0.9 }, 1.05)
        .to('.hero__ctas', { autoAlpha: 1, y: 0, duration: 0.85 }, 1.25)
        .to('.hero__showreel', { autoAlpha: 1, y: 0, duration: 0.8 }, 1.45)

      return () => {
        tl.kill()
      }
    },
    { scope: rootRef, dependencies: [ready, reducedMotion] },
  )

  return (
    <section className="hero" id="home" ref={rootRef} aria-label="Introduction">
      <div className="hero__media" aria-hidden="false">
        <img className="hero__img" src={askane.hero.image} alt={askane.hero.imageAlt} />
        <span className="hero__feather" aria-hidden="true" />
      </div>

      <div className="hero__content">
        <div className="hero__inner">
          <span className="hero__eyebrow">{askane.hero.eyebrow}</span>

          <h1 className="hero__title" ref={titleRef}>
            <span className="line">
              <span className="line-inner">{chars(askane.hero.line1, 'a')}</span>
            </span>
            <span className="line">
              <span className="line-inner">{chars(askane.hero.line2, 'b')}</span>
            </span>
          </h1>

          <p className="hero__sub">{askane.hero.sub}</p>

          <div className="hero__ctas">
            <button
              type="button"
              className="btn btn--dark"
              onClick={() => scrollToTarget('#contact')}
            >
              <span>{askane.hero.cta1}</span>
              <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn--light"
              onClick={() => scrollToTarget('#projets')}
            >
              <span>{askane.hero.cta2}</span>
              <img className="btn__icon" src={icons.arrowDark} alt="" aria-hidden="true" />
            </button>
          </div>

          <a
            className="hero__showreel"
            href={askane.showreelUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src={icons.play} alt="" aria-hidden="true" />
            <span>{askane.hero.showreel}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
