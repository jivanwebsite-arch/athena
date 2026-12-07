import { useEffect, useRef, useState } from 'react'
import { askane, icons } from '../content/askane'
import { scrollToTarget, stopScroll, startScroll } from '../lib/lenis'

const links = [
  { href: '#projets', label: 'Projets' },
  { href: '#offres', label: 'Offres' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const wasOpen = useRef(false)

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(href)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (open) {
      stopScroll()
      document.body.style.overflow = 'hidden'
    } else if (wasOpen.current) {
      // Ne relâche le scroll que si le menu était ouvert (jamais au montage :
      // le préchargeur détient encore le scroll à ce moment-là).
      document.body.style.overflow = ''
      startScroll()
    }
    wasOpen.current = open

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className={`nav${open ? ' menu-open' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="nav__inner">
          <a className="nav__logo" href="#home" onClick={go('#home')} aria-label={askane.name}>
            Askane<sup>®</sup>
          </a>

          <nav className="nav__links" aria-label="Navigation principale">
            {links.map((l) => (
              <a key={l.href} className="nav__link" href={l.href} onClick={go(l.href)}>
                {l.label}
              </a>
            ))}
          </nav>

          <button type="button" className="btn btn--dark nav__cta" onClick={go('#contact')}>
            <span>{askane.hero.cta1}</span>
            <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="nav__burger"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <nav className="menu__links" aria-label="Menu mobile">
          <a className="menu__link" href="#home" onClick={go('#home')}>
            <span>00</span>Accueil
          </a>
          {links.map((l, i) => (
            <a key={l.href} className="menu__link" href={l.href} onClick={go(l.href)}>
              <span>0{i + 1}</span>
              {l.label}
            </a>
          ))}
        </nav>
        <button type="button" className="btn btn--dark menu__cta" onClick={go('#contact')}>
          <span>{askane.hero.cta1}</span>
          <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
        </button>
        <div className="menu__foot">
          <span>{askane.tagline}</span>
          <span>Paris · FR</span>
        </div>
      </div>
    </>
  )
}
