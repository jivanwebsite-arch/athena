import { useEffect, useRef, useState } from 'react'
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
  isCoarsePointer,
} from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { projects, type Project } from '../../content/site'
import { ArrowUpRight } from 'lucide-react'

interface Props {
  onActiveSection: (id: string) => void
  onOpenProject: (id: string) => void
}

/**
 * Askane-style project index: full-width typographic rows over a
 * grayscale preview, with a circular colour lens that follows the
 * cursor. Touch devices get inline thumbnails instead.
 */
export default function Work({ onActiveSection, onOpenProject }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Project | null>(null)

  useSectionTracking('work', onActiveSection)

  /* Rows rise into place --------------------------------------------- */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      gsap.from('.work-row', {
        autoAlpha: 0,
        y: 48,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: {
          trigger: '.work__list',
          start: 'top 78%',
          once: true,
        },
      })
    },
    { scope: rootRef },
  )

  /* Colour lens follows the pointer across the list -------------------- */
  useEffect(() => {
    if (prefersReducedMotion() || isCoarsePointer()) return

    const list = listRef.current
    const preview = previewRef.current
    const lens = lensRef.current
    if (!list || !preview || !lens) return

    const inner = lens.querySelector('img')
    if (!inner) return

    const pos = { x: 0, y: 0 }
    let size = 0

    const render = () => {
      const R = size / 2
      const lx = pos.x - R
      const ly = pos.y - R
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`
      inner.style.transform = `translate3d(${-lx}px, ${-ly}px, 0)`
    }

    const sync = () => {
      size = lens.offsetWidth || 260
      inner.style.width = `${preview.clientWidth}px`
      inner.style.height = `${preview.clientHeight}px`
      render()
    }
    sync()

    pos.x = list.clientWidth / 2
    pos.y = list.clientHeight / 2
    sync()

    const ro = new ResizeObserver(sync)
    ro.observe(preview)

    const xTo = gsap.quickTo(pos, 'x', {
      duration: 0.45,
      ease: 'power3',
      onUpdate: render,
    })
    const yTo = gsap.quickTo(pos, 'y', {
      duration: 0.45,
      ease: 'power3',
      onUpdate: render,
    })

    const onMove = (e: PointerEvent) => {
      const rect = list.getBoundingClientRect()
      xTo(e.clientX - rect.left)
      yTo(e.clientY - rect.top)
    }

    list.addEventListener('pointermove', onMove, { passive: true })

    /* Keep a reference for keyboard focus to centre the lens */
    ;(list as HTMLElement & { _lensHome?: () => void })._lensHome = () => {
      xTo(list.clientWidth / 2)
      yTo(list.clientHeight / 2)
    }

    return () => {
      ro.disconnect()
      list.removeEventListener('pointermove', onMove)
      gsap.killTweensOf([pos, lens, inner])
    }
  }, [])

  const activate = (project: Project) => setActive(project)

  return (
    <section className="section work" id="work" ref={rootRef} aria-labelledby="work-title">
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">03</span>
          <h2 className="section-head__title" id="work-title">
            Selected Work
          </h2>
          <p className="section-head__aside">
            Hover a line — the lens brings the project into colour. Click to
            open the case study.
          </p>
        </header>

        <p className="work__intro">
          A selection of recent collaborations across luxury, architecture,
          product and place — <em className="gold italic">crafted end to end.</em>
        </p>

        <div
          className="work__list"
          ref={listRef}
          data-active={active ? 'true' : undefined}
          onMouseLeave={() => setActive(null)}
        >
          {/* Grayscale backdrop + colour lens */}
          <div className="work-preview" ref={previewRef} aria-hidden="true">
            <img
              className="work-preview__base"
              src={(active ?? projects[0]).image}
              alt=""
            />
            <span className="work-preview__scrim" />
            <div className="work-preview__lens" ref={lensRef}>
              <img src={(active ?? projects[0]).image} alt="" />
            </div>
          </div>

          {projects.map((project) => (
            <button
              type="button"
              key={project.id}
              className={`work-row${active?.id === project.id ? ' is-active' : ''}`}
              data-cursor="lens"
              onMouseEnter={() => activate(project)}
              onFocus={() => {
                activate(project)
                const home = (
                  listRef.current as (HTMLElement & { _lensHome?: () => void }) | null
                )?._lensHome
                home?.()
              }}
              onClick={() => onOpenProject(project.id)}
            >
              <span className="work-row__index">{project.index}</span>

              <span className="work-row__main">
                <span className="work-row__title">{project.title}</span>
                <span className="work-row__desc">{project.subtitle}</span>
              </span>

              <span className="work-row__tags">{project.stack.slice(0, 3).join(' · ')}</span>

              <img
                className="work-row__thumb"
                src={project.image}
                alt=""
                loading="lazy"
                decoding="async"
              />

              <span className="work-row__year">{project.year}</span>

              <span className="work-row__arrow" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </button>
          ))}
        </div>

        <p className="work__note">
          Full case studies for all {String(projects.length).padStart(2, '0')}{' '}
          projects — outcomes, process and metrics inside.
        </p>
      </div>
    </section>
  )
}
