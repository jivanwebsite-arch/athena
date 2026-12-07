import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { about } from '../../content/site'

interface Props {
  onActiveSection: (id: string) => void
}

export default function About({ onActiveSection }: Props) {
  const rootRef = useRef<HTMLElement>(null)

  useSectionTracking('about', onActiveSection)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      /* Statement — line-by-line mask reveal */
      gsap.from('.about__statement .line-inner', {
        yPercent: 112,
        duration: 1.15,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: '.about__statement',
          start: 'top 78%',
          once: true,
        },
      })

      /* Image — clip reveal + slow settle */
      gsap.from('.about__image-wrap', {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 1.5,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: '.about__media',
          start: 'top 75%',
          once: true,
        },
      })

      gsap.fromTo(
        '.about__image-wrap img',
        { scale: 1.25, yPercent: -4 },
        {
          scale: 1.04,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about__media',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )

      /* Copy + stats */
      gsap.from('.about__copy > p, .about__stats, .about__image-caption', {
        autoAlpha: 0,
        y: 34,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: '.about__body',
          start: 'top 72%',
          once: true,
        },
      })

      /* Counters */
      const counters = gsap.utils.toArray<HTMLElement>('.about__stat-value')
      counters.forEach((el) => {
        const target = Number(el.dataset.value ?? '0')
        const suffix = el.dataset.suffix ?? ''
        const obj = { v: 0 }
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          snap: { v: 1 },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.v)}${suffix}`
          },
          scrollTrigger: {
            trigger: '.about__stats',
            start: 'top 82%',
            once: true,
          },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section className="section about" id="about" ref={rootRef} aria-labelledby="about-title">
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">01</span>
          <h2 className="section-head__title" id="about-title">
            {about.eyebrow}
          </h2>
          <p className="section-head__aside">
            Philosophy, background and the way I like to work.
          </p>
        </header>

        <h3 className="about__statement">
          {about.statement.map((line, i) => (
            <span className="line" key={i}>
              <span className="line-inner">{line}</span>
            </span>
          ))}
        </h3>

        <div className="about__body">
          <figure className="about__media">
            <div className="about__image-wrap">
              <img
                src={about.image}
                alt={about.imageAlt}
                loading="lazy"
                decoding="async"
                width={1200}
                height={1500}
              />
            </div>
            <figcaption className="about__image-caption">
              <span>The atelier</span>
              <span>Kuala Lumpur</span>
            </figcaption>
          </figure>

          <div className="about__copy">
            {about.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            <div className="about__stats">
              {about.stats.map((stat) => (
                <div className="about__stat" key={stat.label}>
                  <span
                    className="about__stat-value"
                    data-value={stat.value}
                    data-suffix={stat.suffix}
                  >
                    0
                    {stat.suffix}
                  </span>
                  <span className="about__stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
