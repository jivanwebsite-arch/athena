import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { projects } from '../../content/site'
import { ArrowUpRight } from 'lucide-react'

interface Props {
  onActiveSection: (id: string) => void
  onOpenProject: (id: string) => void
}

export default function Work({ onActiveSection, onOpenProject }: Props) {
  const rootRef = useRef<HTMLElement>(null)

  useSectionTracking('work', onActiveSection)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      const cards = gsap.utils.toArray<HTMLElement>('.project')

      cards.forEach((card) => {
        const wrap = card.querySelector('.project__image-wrap')
        const img = card.querySelector('.project__image')
        const info = card.querySelectorAll('.project__info > *')

        /* Image unmasks from the bottom edge */
        gsap.from(wrap, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 1.45,
          ease: 'power4.inOut',
          scrollTrigger: { trigger: card, start: 'top 74%', once: true },
        })

        /* Image settles as it travels through the viewport */
        gsap.fromTo(
          img,
          { scale: 1.18 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'center center',
              scrub: true,
            },
          },
        )

        /* Copy rises in sequence */
        gsap.from(info, {
          autoAlpha: 0,
          y: 38,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: card, start: 'top 70%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section className="section work" id="work" ref={rootRef} aria-labelledby="work-title">
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">03</span>
          <h2 className="section-head__title" id="work-title">
            Selected Work
          </h2>
          <p className="section-head__aside">
            Each project is its own visual story — open one to read the case
            study.
          </p>
        </header>

        <p className="work__intro">
          A selection of recent collaborations across luxury, architecture,
          product and place — <em className="gold italic">crafted end to end.</em>
        </p>

        <div className="work__list">
          {projects.map((project) => (
            <article className="project" key={project.id}>
              <button
                type="button"
                className="project__media"
                data-cursor="view"
                onClick={() => onOpenProject(project.id)}
                aria-label={`Open case study: ${project.title}`}
              >
                <div className="project__image-wrap">
                  <img
                    className="project__image"
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    decoding="async"
                    width={1600}
                    height={1100}
                  />
                  <span className="project__image-index" aria-hidden="true">
                    {project.index}
                  </span>
                  <span className="project__year-tag">{project.year}</span>
                </div>
              </button>

              <div className="project__info">
                <span className="project__index">
                  Project {project.index} — {project.year}
                </span>

                <button
                  type="button"
                  className="project__title-link"
                  data-cursor="link"
                  onClick={() => onOpenProject(project.id)}
                >
                  <span className="project__title">
                    <span className="title-base">{project.title}</span>
                    <span className="title-ghost" aria-hidden="true">
                      {project.title}
                    </span>
                  </span>
                </button>

                <p className="project__subtitle">{project.subtitle}</p>
                <p className="project__desc">{project.description}</p>

                <div className="project__meta">
                  <div className="project__meta-row">
                    <span className="project__meta-key">Role</span>
                    <span className="project__meta-val">{project.role}</span>
                  </div>
                  <div className="project__meta-row">
                    <span className="project__meta-key">Stack</span>
                    <span className="project__meta-val">
                      {project.stack.join(' · ')}
                    </span>
                  </div>
                  <div className="project__meta-row">
                    <span className="project__meta-key">Client</span>
                    <span className="project__meta-val">{project.client}</span>
                  </div>
                </div>

                <div className="project__actions">
                  <button
                    type="button"
                    className="btn-line"
                    data-cursor="link"
                    onClick={() => onOpenProject(project.id)}
                  >
                    <span>View case study</span>
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                  {project.url && (
                    <a
                      className="btn-line btn-ghost"
                      href={project.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      data-cursor="link"
                    >
                      <span>Visit site</span>
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
