import { useRef } from 'react'
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { expertise } from '../../content/site'

interface Props {
  onActiveSection: (id: string) => void
}

export default function Expertise({ onActiveSection }: Props) {
  const rootRef = useRef<HTMLElement>(null)

  useSectionTracking('expertise', onActiveSection)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      /* Rows rise into place */
      gsap.from('.expertise__row', {
        autoAlpha: 0,
        y: 44,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: {
          trigger: '.expertise__list',
          start: 'top 78%',
          once: true,
        },
      })

      /* Character reveal on each title (SplitText) */
      const titles = gsap.utils.toArray<HTMLElement>('.expertise__title')
      const splits = titles.map((title) =>
        SplitText.create(title, { type: 'chars', charsClass: 'ex-char' }),
      )

      splits.forEach((split, i) => {
        gsap.from(split.chars, {
          yPercent: 118,
          duration: 1,
          ease: 'power4.out',
          stagger: 0.018,
          scrollTrigger: {
            trigger: titles[i],
            start: 'top 85%',
            once: true,
          },
        })
      })

      /* Ghost numerals drift with scroll */
      gsap.utils.toArray<HTMLElement>('.expertise__ghost').forEach((ghost) => {
        gsap.fromTo(
          ghost,
          { yPercent: -30 },
          {
            yPercent: -70,
            ease: 'none',
            scrollTrigger: {
              trigger: ghost.closest('.expertise__row'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })

      return () => {
        splits.forEach((split) => split.revert())
      }
    },
    { scope: rootRef },
  )

  return (
    <section
      className="section expertise"
      id="expertise"
      ref={rootRef}
      aria-labelledby="expertise-title"
    >
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">02</span>
          <h2 className="section-head__title" id="expertise-title">
            Expertise
          </h2>
          <p className="section-head__aside">
            Four disciplines, one standard of execution.
          </p>
        </header>

        <div className="expertise__list">
          {expertise.map((item) => (
            <article className="expertise__row" key={item.index}>
              <span className="expertise__ghost" aria-hidden="true">
                {item.index}
              </span>
              <span className="expertise__index">{item.index}</span>
              <div className="expertise__title-wrap">
                <h3 className="expertise__title">{item.title}</h3>
              </div>
              <div className="expertise__detail">
                <p className="expertise__desc">{item.description}</p>
                <ul className="expertise__tags">
                  {item.tags.map((tag) => (
                    <li className="expertise__tag" key={tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
