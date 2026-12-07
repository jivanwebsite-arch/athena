import { useEffect, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { nav, site } from '../content/site'

interface Props {
  open: boolean
  onClose: () => void
  onNavigate: (id: string) => void
}

/**
 * Full-screen menu — clip-path curtain with staggered serif links.
 * Handles its own focus trap; Escape is handled globally in App.
 */
export default function MenuOverlay({ open, onClose, onNavigate }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)
  const firstLinkRef = useRef<HTMLButtonElement>(null)

  useGSAP(
    () => {
      const el = rootRef.current
      if (!el) return

      if (open) {
        wasOpenRef.current = true
        el.classList.add('is-open')

        const links = el.querySelectorAll('.menu__link')
        const foot = el.querySelector('.menu__foot')

        if (prefersReducedMotion()) {
          gsap.set(el, { clipPath: 'inset(0 0 0% 0)', visibility: 'visible' })
          gsap.set(links, { y: 0, opacity: 1 })
          gsap.set(foot, { opacity: 1 })
          firstLinkRef.current?.focus({ preventScroll: true })
          return
        }

        gsap
          .timeline({
            onComplete: () =>
              firstLinkRef.current?.focus({ preventScroll: true }),
          })
          .set(el, { visibility: 'visible' })
          .fromTo(
            el,
            { clipPath: 'inset(0 0 100% 0)' },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.95,
              ease: 'power4.inOut',
            },
          )
          .to(
            links,
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power4.out',
              stagger: 0.055,
            },
            '-=0.5',
          )
          .to(foot, { opacity: 1, duration: 0.6 }, '-=0.45')
      } else {
        if (!wasOpenRef.current) return
        wasOpenRef.current = false
        el.classList.remove('is-open')

        const links = el.querySelectorAll('.menu__link')
        const foot = el.querySelector('.menu__foot')

        if (prefersReducedMotion()) {
          gsap.set(el, { visibility: 'hidden', clipPath: 'inset(0 0 100% 0)' })
          gsap.set(links, { y: '110%', opacity: 0 })
          gsap.set(foot, { opacity: 0 })
          return
        }

        gsap
          .timeline()
          .to(links, {
            y: '110%',
            opacity: 0,
            duration: 0.4,
            ease: 'power3.in',
            stagger: 0.025,
          })
          .to(
            foot,
            { opacity: 0, duration: 0.3, ease: 'power2.in' },
            '<',
          )
          .to(
            el,
            {
              clipPath: 'inset(0 0 100% 0)',
              duration: 0.75,
              ease: 'power4.inOut',
            },
            '-=0.15',
          )
          .set(el, { visibility: 'hidden' })
      }
    },
    { scope: rootRef, dependencies: [open] },
  )

  /* Return focus to the menu trigger on close --------------------------- */
  useEffect(() => {
    if (!open) {
      const btn = document.querySelector<HTMLButtonElement>('.nav__menu-btn')
      if (wasOpenRef.current || btn) btn?.focus({ preventScroll: true })
    }
  }, [open])

  /* Focus trap ----------------------------------------------------------- */
  useEffect(() => {
    if (!open) return
    const el = rootRef.current
    if (!el) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const focusables = el.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      )
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const activeEl = document.activeElement
      if (e.shiftKey && activeEl === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div
      ref={rootRef}
      id="site-menu"
      className="menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
    >
      <div
        className="menu__inner"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <nav
          className="menu__list"
          aria-label="Sections"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          {nav.map((item, i) => (
            <div className="menu__item" key={item.id}>
              <button
                ref={i === 0 ? firstLinkRef : undefined}
                type="button"
                className="menu__link"
                data-cursor="link"
                onClick={() => onNavigate(item.id)}
              >
                <span className="menu__link-index">{item.index}</span>
                <span className="menu__link-label">{item.label}</span>
                <span className="menu__link-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            </div>
          ))}
        </nav>

        <div className="menu__foot">
          <div>
            <span className="label" style={{ display: 'block', marginBottom: '0.6rem' }}>
              Start a conversation
            </span>
            <a
              className="menu__foot-email"
              href={`mailto:${site.email}`}
              data-cursor="link"
            >
              {site.email}
            </a>
          </div>
          <div className="menu__foot-socials">
            {site.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                data-cursor="link"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
