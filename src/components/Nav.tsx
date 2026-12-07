import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { nav, site } from '../content/site'
import { formatKulTime } from '../lib/time'
import { scrollToTarget } from '../lib/lenis'
import Magnetic from './Magnetic'

interface Props {
  menuOpen: boolean
  onToggleMenu: () => void
  activeSection: string
}

function formatClock(): string {
  return formatKulTime()
}

export default function Nav({ menuOpen, onToggleMenu, activeSection }: Props) {
  const navRef = useRef<HTMLElement>(null)
  const indicatorRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [clock, setClock] = useState(formatClock)

  const active = nav.find((item) => item.id === activeSection) ?? nav[0]

  /* Background + hide-on-scroll --------------------------------------- */
  useGSAP(
    () => {
      const el = navRef.current
      if (!el) return

      const yTo = gsap.quickTo(el, 'yPercent', {
        duration: 0.55,
        ease: 'power3.out',
      })

      ScrollTrigger.create({
        start: 64,
        end: 'max',
        onToggle: (self) => setScrolled(self.isActive),
        onUpdate: (self) => {
          if (menuOpen) return
          if (self.direction === 1 && self.scroll() > 320) yTo(-105)
          else yTo(0)
        },
      })

      return () => {
        yTo(0)
      }
    },
    { dependencies: [menuOpen] },
  )

  /* Never hide while the menu is open ---------------------------------- */
  useEffect(() => {
    if (menuOpen && navRef.current) {
      gsap.to(navRef.current, { yPercent: 0, duration: 0.4, ease: 'power3.out' })
    }
  }, [menuOpen])

  /* Section indicator swap --------------------------------------------- */
  useEffect(() => {
    if (!indicatorRef.current) return
    gsap.fromTo(
      indicatorRef.current,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' },
    )
  }, [activeSection])

  /* Local clock ---------------------------------------------------------- */
  useEffect(() => {
    const id = window.setInterval(() => setClock(formatKulTime()), 20_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <header
      ref={navRef}
      className={`nav${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}
    >
      <button
        className="nav__logo"
        onClick={() => scrollToTarget(0)}
        aria-label={`${site.name} — back to top`}
      >
        A<span className="gold-slash">/</span>M
      </button>

      <div className="nav__status" aria-hidden="true">
        <span className="nav__status-dot" />
        <span>{site.availability}</span>
      </div>

      <div className="nav__right">
        <div
          className="nav__section-indicator"
          ref={indicatorRef}
          aria-live="polite"
        >
          <span className="nav__section-index">{active.index}</span>
          <span className="nav__section-name">{active.label}</span>
        </div>

        <span className="nav__time" aria-label="Local time in Kuala Lumpur">
          KUL {clock}
        </span>

        <Magnetic strength={0.25}>
          <button
            className="nav__menu-btn"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            data-cursor="link"
          >
            <span className="menu-label">
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </span>
            <span className="nav__menu-lines" aria-hidden="true" />
          </button>
        </Magnetic>
      </div>
    </header>
  )
}
