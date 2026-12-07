import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { awards, experience } from '../../content/site'

interface Props {
  onActiveSection: (id: string) => void
}

export default function Experience({ onActiveSection }: Props) {
  const rootRef = useRef<HTMLElement>(null)

  useSectionTracking('experience', onActiveSection)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      /* The gold rail draws itself as you travel the timeline */
      gsap.to('.experience__rail', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.experience__timeline',
          start: 'top 70%',
          end: 'bottom 75%',
          scrub: true,
        },
      })

      gsap.from('.exp-entry', {
        autoAlpha: 0,
        y: 44,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: '.experience__timeline',
          start: 'top 74%',
          once: true,
        },
      })

      gsap.from('.awards__item', {
        autoAlpha: 0,
        y: 22,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: {
          trigger: '.awards',
          start: 'top 88%',
          once: true,
        },
      })
    },
    { scope: rootRef },
  )

  return (
    <section
      className="section experience"
      id="experience"
      ref={rootRef}
      aria-labelledby="experience-title"
    >
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">04</span>
          <h2 className="section-head__title" id="experience-title">
            Experience
          </h2>
          <p className="section-head__aside">
            Eight years between studios, screens and standards.
          </p>
        </header>

        <div className="experience__timeline">
          <span className="experience__rail" aria-hidden="true" />

          {experience.map((entry) => (
            <article className="exp-entry" key={`${entry.company}-${entry.period}`}>
              <span className="exp-entry__period">{entry.period}</span>
              <div>
                <h3 className="exp-entry__role">{entry.role}</h3>
                <p className="exp-entry__company">
                  {entry.company}
                  <span>{entry.location}</span>
                </p>
                <ul className="exp-entry__points">
                  {entry.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="awards" aria-label="Selected awards">
          {awards.map((award) => (
            <span className="awards__item" key={award}>
              {award}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
