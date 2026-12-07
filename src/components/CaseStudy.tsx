import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { projects, type Project } from '../content/site'
import { ArrowRight, X } from 'lucide-react'

interface Props {
  project: Project | null
  onClose: () => void
  onNext: (id: string) => void
}

/**
 * Full-screen case study reader. Opens with a cinematic clip wipe,
 * swaps content in place when advancing to the next project, and
 * restores focus to the trigger when closed.
 */
export default function CaseStudy({ project, onClose, onNext }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const animRef = useRef<gsap.core.Timeline | null>(null)
  const isOpenRef = useRef(false)
  const pendingOpenRef = useRef(false)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  const [display, setDisplay] = useState<Project | null>(null)
  const [open, setOpen] = useState(false)

  const killAnim = () => {
    animRef.current?.kill()
    animRef.current = null
    if (rootRef.current) gsap.killTweensOf(rootRef.current)
    if (contentRef.current) gsap.killTweensOf(contentRef.current)
  }

  const playOpen = () => {
    const root = rootRef.current
    const content = contentRef.current
    if (!root || !content) return

    killAnim()
    root.scrollTop = 0
    root.classList.add('is-open')
    setOpen(true)

    if (prefersReducedMotion()) {
      gsap.set(root, { clipPath: 'inset(0% 0 0 0)', visibility: 'visible' })
      gsap.set(content, { autoAlpha: 1, y: 0 })
      closeBtnRef.current?.focus({ preventScroll: true })
      return
    }

    const q = gsap.utils.selector(content)
    animRef.current = gsap
      .timeline({
        onComplete: () => closeBtnRef.current?.focus({ preventScroll: true }),
      })
      .set(root, { visibility: 'visible' })
      .fromTo(
        root,
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power4.inOut' },
      )
      .from(
        q('.cs-hero__index'),
        { autoAlpha: 0, y: 24, duration: 0.7, ease: 'power3.out' },
        '-=0.45',
      )
      .from(
        q('.cs-hero__title'),
        { autoAlpha: 0, y: 70, duration: 1, ease: 'power4.out' },
        '-=0.55',
      )
      .from(
        q('.cs-hero__subtitle'),
        { autoAlpha: 0, y: 30, duration: 0.8, ease: 'power3.out' },
        '-=0.7',
      )
      .from(
        q('.cs-meta__cell'),
        {
          autoAlpha: 0,
          y: 30,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.07,
        },
        '-=0.55',
      )
      .fromTo(
        q('.cs-cover'),
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)',
          duration: 1.2,
          ease: 'power4.inOut',
        },
        '-=0.8',
      )
      .from(
        q('.cs-cover img'),
        { scale: 1.2, duration: 1.6, ease: 'power3.out' },
        '-=1.2',
      )
      .from(
        [q('.cs-overview'), q('.cs-sections > *')],
        {
          autoAlpha: 0,
          y: 40,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.1,
        },
        '-=0.7',
      )
  }

  const playSwap = (next: Project) => {
    const content = contentRef.current
    const root = rootRef.current
    if (!content || !root) {
      setDisplay(next)
      return
    }

    killAnim()

    if (prefersReducedMotion()) {
      setDisplay(next)
      root.scrollTop = 0
      return
    }

    animRef.current = gsap
      .timeline()
      .to(content, {
        autoAlpha: 0,
        y: -26,
        duration: 0.4,
        ease: 'power2.in',
      })
      .call(() => {
        setDisplay(next)
      })
      .add(() => {
        root.scrollTop = 0
        gsap.set(content, { y: 34 })
      })
      .to(content, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        delay: 0.05,
      })
  }

  const playClose = () => {
    const root = rootRef.current
    if (!root) return

    killAnim()
    root.classList.remove('is-open')
    setOpen(false)

    const restore = () => {
      prevFocusRef.current?.focus?.({ preventScroll: true })
      prevFocusRef.current = null
    }

    if (prefersReducedMotion()) {
      gsap.set(root, { clipPath: 'inset(100% 0 0 0)', visibility: 'hidden' })
      restore()
      return
    }

    animRef.current = gsap
      .timeline({ onComplete: restore })
      .to(root, {
        clipPath: 'inset(100% 0 0 0)',
        duration: 0.85,
        ease: 'power4.inOut',
      })
      .set(root, { visibility: 'hidden' })
  }

  /* React to project prop changes --------------------------------------- */
  useEffect(() => {
    if (project && !isOpenRef.current) {
      isOpenRef.current = true
      prevFocusRef.current = document.activeElement as HTMLElement | null
      pendingOpenRef.current = true
      setDisplay(project)
    } else if (project && isOpenRef.current) {
      if (project.id !== display?.id) playSwap(project)
    } else if (!project && isOpenRef.current) {
      isOpenRef.current = false
      playClose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project])

  /* Play the open animation once the content is committed ---------------- */
  useLayoutEffect(() => {
    if (display && pendingOpenRef.current) {
      pendingOpenRef.current = false
      playOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display])

  /* Focus trap while open ------------------------------------------------- */
  useEffect(() => {
    if (!open) return
    const root = rootRef.current
    if (!root) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const focusables = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      )
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  /* Cleanup on unmount ---------------------------------------------------- */
  useEffect(() => () => killAnim(), [])

  const nextProject = display
    ? projects[(projects.findIndex((p) => p.id === display.id) + 1) % projects.length]
    : null

  return (
    <div
      ref={rootRef}
      className="case-study"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-title"
      aria-hidden={!open}
      inert={!open}
      data-lenis-prevent
    >
      <div className="cs-bar">
        <span className="cs-bar__title">{display?.title ?? 'Case study'}</span>
        <div className="cs-bar__actions">
          <span className="cs-bar__index">
            {display?.index ?? '00'} / 0{projects.length}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="cs-close"
            onClick={onClose}
            data-cursor="link"
          >
            <span>Close</span>
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      {display && (
        <div ref={contentRef}>
          <header className="cs-hero">
            <p className="cs-hero__index">Case study — {display.index}</p>
            <h2 className="cs-hero__title" id="cs-title">
              {display.title}
            </h2>
            <p className="cs-hero__subtitle">{display.subtitle}</p>

            <div className="cs-meta">
              <div className="cs-meta__cell">
                <p className="cs-meta__key">Client</p>
                <p className="cs-meta__val">{display.client}</p>
              </div>
              <div className="cs-meta__cell">
                <p className="cs-meta__key">Year</p>
                <p className="cs-meta__val">{display.year}</p>
              </div>
              <div className="cs-meta__cell">
                <p className="cs-meta__key">Role</p>
                <p className="cs-meta__val">{display.role}</p>
              </div>
              <div className="cs-meta__cell">
                <p className="cs-meta__key">Stack</p>
                <p className="cs-meta__val cs-meta__val--tags">
                  {display.stack.join(' · ')}
                </p>
              </div>
            </div>
          </header>

          <figure className="cs-cover">
            <img
              src={display.image}
              alt={display.imageAlt}
              loading="lazy"
              decoding="async"
              width={1800}
              height={900}
            />
          </figure>

          <div className="cs-body">
            <p className="cs-overview">{display.caseStudy.overview}</p>

            <div className="cs-sections">
              {display.caseStudy.sections.map((section) => (
                <section className="cs-section" key={section.heading}>
                  <h3 className="cs-section__heading">{section.heading}</h3>
                  <div className="cs-section__body">
                    {section.body.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <div className="cs-metrics">
            {display.caseStudy.metrics.map((metric) => (
              <div className="cs-metric" key={metric.label}>
                <span className="cs-metric__value">{metric.value}</span>
                <span className="cs-metric__label">{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="cs-gallery">
            {display.caseStudy.gallery.map((item) => (
              <figure className="cs-gallery__figure" key={item.src + item.caption}>
                <div className="cs-gallery__img-wrap">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    width={1200}
                    height={900}
                  />
                </div>
                <figcaption className="cs-gallery__caption">
                  <span>{item.caption}</span>
                  <span aria-hidden="true">◆</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="cs-foot">
            <div>
              <p className="cs-next__label">Continue reading</p>
              {nextProject && (
                <button
                  type="button"
                  className="cs-next"
                  onClick={() => onNext(nextProject.id)}
                  data-cursor="link"
                >
                  <span className="cs-next__title">
                    {nextProject.title}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>
            <button
              type="button"
              className="btn-line"
              onClick={onClose}
              data-cursor="link"
            >
              <span>Back to all work</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
