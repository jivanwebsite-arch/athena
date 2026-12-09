import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { stopScroll, startScroll } from '../lib/lenis'
import { Link, useRoute } from '../lib/router'
import { trapFocus } from '../lib/focusTrap'
import { nav, categories, site } from '../content/site'

/**
 * Fixed navigation (adapts on scroll) + fullscreen menu overlay.
 */
export default function Nav() {
  const route = useRoute()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const overlayTl = useRef<gsap.core.Timeline | null>(null)

  /* Adapt on scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Close menu when the route changes */
  useEffect(() => {
    setOpen(false)
  }, [route.path])

  /* Menu open / close animation */
  useGSAP(
    () => {
      const menu = menuRef.current
      if (!menu) return

      if (open) {
        stopScroll()
        menu.style.visibility = 'visible'
        const links = menu.querySelectorAll('.menu__link, .menu__aside > *')
        overlayTl.current?.kill()
        overlayTl.current = gsap.timeline()
          .fromTo(
            menu,
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', duration: prefersReducedMotion() ? 0 : 0.6, ease: 'power4.inOut' },
          )
          .fromTo(
            links,
            { y: 44, autoAlpha: 0, clipPath: 'inset(0 0 100% 0)' },
            {
              y: 0,
              autoAlpha: 1,
              clipPath: 'inset(0 0 0% 0)',
              duration: prefersReducedMotion() ? 0 : 0.8,
              stagger: 0.055,
              ease: 'expo.out',
            },
            prefersReducedMotion() ? 0 : '-=0.25',
          )
      } else {
        if (menu.style.visibility !== 'visible') return
        overlayTl.current?.kill()
        overlayTl.current = gsap.timeline({
          onComplete: () => {
            menu.style.visibility = 'hidden'
            startScroll()
          },
        }).fromTo(
          menu,
          { clipPath: 'inset(0 0 0% 0)' },
          { clipPath: 'inset(0 0 100% 0)', duration: prefersReducedMotion() ? 0 : 0.5, ease: 'power4.inOut' },
        )
      }
    },
    { scope: menuRef, dependencies: [open] },
  )

  /* Never leave scroll locked if we unmount while open */
  useEffect(() => () => startScroll(), [])

  /* Escape closes */
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  /* Real dialog behavior: focus the close button on open, trap Tab inside,
     mark the page behind inert, restore focus on close. */
  useEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const opener = document.activeElement as HTMLElement | null
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(
      (el): el is HTMLElement => Boolean(el),
    )
    behind.forEach((el) => el.setAttribute('inert', ''))
    const release = menu ? trapFocus(menu) : null
    menu?.querySelector<HTMLElement>('.menu__close')?.focus()
    return () => {
      release?.()
      behind.forEach((el) => el.removeAttribute('inert'))
      opener?.focus()
    }
  }, [open])

  const isActive = (to: string) =>
    to === '/' ? route.path === '/' : route.path.startsWith(to)

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
        <Link to="/" className="nav__logo" aria-label="ATHENA — home">
          ATHENA
        </Link>

        <div className="nav__right">
          <nav className="nav__links" aria-label="Primary">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nav__link${isActive(item.to) ? ' is-active' : ''}`}
                aria-current={isActive(item.to) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="nav__menu-btn"
            aria-expanded={open}
            aria-controls="athena-menu"
            onClick={() => setOpen(true)}
          >
            MENU
            <span className="nav__burger" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <div
        className="menu"
        id="athena-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
      >
        <button type="button" className="menu__close" aria-label="Close menu" onClick={() => setOpen(false)}>
          ✕
        </button>

        <div className="menu__inner">
          <nav className="menu__links" aria-label="Menu">
            {nav.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                className="menu__link"
                onClick={() => setOpen(false)}
              >
                <span className="menu__num">0{i + 1}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="menu__aside">
            <div>
              <p className="u-label u-label--gold menu__aside-title">Topics</p>
              <div className="menu__cats">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/category/${c.slug}`}
                    className="menu__cat"
                    onClick={() => setOpen(false)}
                  >
                    {c.name.charAt(0) + c.name.slice(1).toLowerCase()}
                  </Link>
                ))}
              </div>
            </div>
            <p className="menu__motto">
              <strong>{site.motto}</strong>
              <br />
              {site.motto2}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
