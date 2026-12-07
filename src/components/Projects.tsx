import { useEffect, useRef, useState } from 'react'
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
  isCoarsePointer,
} from '../lib/gsap'
import { askane, icons, type ProjectItem } from '../content/askane'

/**
 * Projets récents — lignes typographiques + lentille couleur qui suit
 * le curseur (effet « lentille » de la référence). Touch/narrow : vignettes.
 */
export default function Projects() {
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<ProjectItem | null>(null)
  const items = askane.projects.items

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.project-row', {
        autoAlpha: 0,
        y: 44,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.07,
        scrollTrigger: { trigger: '.projects__list', start: 'top 80%', once: true },
      })
    },
    { scope: rootRef },
  )

  useEffect(() => {
    if (prefersReducedMotion() || isCoarsePointer()) return

    const list = listRef.current
    const preview = previewRef.current
    const lens = lensRef.current
    if (!list || !preview || !lens) return
    const inner = lens.querySelector('img')
    if (!inner) return

    const pos = { x: list.clientWidth / 2, y: list.clientHeight / 2 }
    let size = 0

    const render = () => {
      const R = size / 2
      const lx = pos.x - R
      const ly = pos.y - R
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`
      inner.style.transform = `translate3d(${-lx}px, ${-ly}px, 0)`
    }

    const sync = () => {
      size = lens.offsetWidth || 240
      inner.style.width = `${preview.clientWidth}px`
      inner.style.height = `${preview.clientHeight}px`
      render()
    }
    sync()

    const ro = new ResizeObserver(sync)
    ro.observe(preview)

    const xTo = gsap.quickTo(pos, 'x', { duration: 0.45, ease: 'power3', onUpdate: render })
    const yTo = gsap.quickTo(pos, 'y', { duration: 0.45, ease: 'power3', onUpdate: render })

    const onMove = (e: PointerEvent) => {
      const rect = list.getBoundingClientRect()
      xTo(e.clientX - rect.left)
      yTo(e.clientY - rect.top)
    }
    list.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      ro.disconnect()
      list.removeEventListener('pointermove', onMove)
      gsap.killTweensOf([pos, lens, inner])
    }
  }, [])

  return (
    <section className="section projects" id="projets" ref={rootRef} aria-labelledby="projets-title">
      <div className="projects__head reveal">
        <h2 className="projects__title" id="projets-title">
          {askane.projects.title}
        </h2>
        <p className="projects__sub">{askane.projects.sub}</p>
      </div>

      <div
        className="projects__list"
        ref={listRef}
        data-active={active ? 'true' : undefined}
        onMouseLeave={() => setActive(null)}
      >
        <div className="projects__preview" ref={previewRef} aria-hidden="true">
          <img className="projects__preview-base" src={(active ?? items[0]).image} alt="" />
          <span className="projects__preview-scrim" />
          <div className="projects__preview-lens" ref={lensRef}>
            <img src={(active ?? items[0]).image} alt="" />
          </div>
        </div>

        {items.map((p, i) => (
          <a
            key={p.id}
            className={`project-row${active?.id === p.id ? ' is-active' : ''}`}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="link"
            onMouseEnter={() => setActive(p)}
            onFocus={() => setActive(p)}
          >
            <span className="project-row__index">{String(i + 1).padStart(2, '0')}</span>
            <span className="project-row__main">
              <span className="project-row__title">{p.title}</span>
              <span className="project-row__desc">{p.description}</span>
            </span>
            <span className="project-row__services">{p.services}</span>
            <img className="project-row__thumb" src={p.image} alt="" loading="lazy" decoding="async" />
            <span className="project-row__year">{p.year}</span>
            <span className="project-row__arrow" aria-hidden="true">
              <img src={icons.arrowDark} alt="" />
            </span>
          </a>
        ))}
      </div>

      <div className="projects__foot reveal">
        <p className="projects__note">{askane.projects.note}</p>
        <a
          className="btn btn--light"
          href={askane.projects.ctaUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{askane.projects.cta}</span>
          <img className="btn__icon" src={icons.arrowDark} alt="" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
