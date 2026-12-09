import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './lib/gsap'
import { initLenis, getLenis, destroyLenis } from './lib/lenis'
import { useRoute, Link, type Route } from './lib/router'
import { refreshAfterLayout } from './lib/motion'
import { initTilt } from './lib/tilt'
import { getArticle } from './content/articles'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import ArticlePage from './pages/Article'
import Stories from './pages/Stories'
import Categories from './pages/Categories'
import About from './pages/About'
import Dashboard from './pages/admin/Dashboard'
import ManagePosts from './pages/admin/ManagePosts'
import Settings from './pages/admin/Settings'
import Editor from './pages/admin/Editor'

function NotFound() {
  return (
    <section className="notfound">
      <div>
        <h1 className="notfound__title">404</h1>
        <p className="notfound__text">
          Even Athena does not know this path. Try the stories instead.
        </p>
        <Link to="/" className="btn btn--gold">
          Return home <span className="btn__arrow">→</span>
        </Link>
      </div>
    </section>
  )
}

function renderRoute(route: Route) {
  const [head, param, sub] = route.parts
  switch (head) {
    case undefined:
      return <Home />
    case 'article':
      return param ? <ArticlePage slug={param} /> : <NotFound />
    case 'stories':
      return <Stories />
    case 'category':
      return param ? <Stories category={param} /> : <Stories />
    case 'categories':
      return <Categories />
    case 'about':
      return <About />
    case 'admin':
      if (!param) return <Dashboard />
      if (param === 'new') return <Editor mode="new" />
      if (param === 'edit') return sub ? <Editor mode="edit" slug={sub} /> : <NotFound />
      if (param === 'posts') return <ManagePosts />
      if (param === 'settings') return <Settings />
      return <NotFound />
    default:
      return <NotFound />
  }
}

export default function App() {
  const route = useRoute()
  const [display, setDisplay] = useState<Route>(route)
  const prevPath = useRef<string | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLSpanElement>(null)

  /* Lenis + layout refresh */
  useEffect(() => {
    initLenis()
    refreshAfterLayout()
    const killTilt = initTilt()
    const onWinLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onWinLoad)
    return () => {
      window.removeEventListener('load', onWinLoad)
      killTilt()
      destroyLenis()
    }
  }, [])

  /* Document title follows the route */
  useEffect(() => {
    const [head, param] = display.parts
    if (head === 'article' && param) {
      const a = getArticle(param)
      document.title = a ? `${a.title} — ATHENA` : 'Story — ATHENA'
    } else if (head === 'admin') {
      document.title = 'Editorial Desk — ATHENA'
    } else if (head) {
      const label = head.charAt(0).toUpperCase() + head.slice(1).replace('-', ' ')
      document.title = `${label} — ATHENA`
    } else {
      document.title = 'ATHENA — Ancient Wisdom. Modern Perspectives. Timeless Stories.'
    }
  }, [display])

  /* Cinematic route transition: crimson-gold curtain swaps the page */
  useEffect(() => {
    if (prevPath.current === null) {
      prevPath.current = route.path
      return
    }
    if (prevPath.current === route.path) return
    prevPath.current = route.path

    const overlay = overlayRef.current
    const mark = markRef.current
    const line = overlay?.querySelector<HTMLElement>('.transition__line') ?? null

    const swap = () => {
      setDisplay(route)
      window.scrollTo(0, 0)
      getLenis()?.scrollTo(0, { immediate: true })
      window.setTimeout(() => ScrollTrigger.refresh(), 150)
    }

    if (!overlay || !mark || prefersReducedMotion()) {
      swap()
      return
    }

    const tl = gsap.timeline()
    if (line) {
      tl.fromTo(
        line,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.32, ease: 'power3.in' },
        0,
      )
    }
    tl.to(overlay, {
      scaleY: 1,
      duration: 0.32,
      ease: 'power3.in',
      transformOrigin: 'bottom',
    })
      .to(mark, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power2.out' }, '-=0.1')
      .add(swap)
      .to(mark, { autoAlpha: 0, duration: 0.16, ease: 'power2.in' }, '+=0.18')
      .to(overlay, {
        scaleY: 0,
        duration: 0.38,
        ease: 'power3.out',
        transformOrigin: 'top',
      })
      .set(overlay, { transformOrigin: 'bottom' })
    if (line) {
      tl.set(line, { transformOrigin: 'right center' }, '<')
      tl.to(line, { scaleX: 0, duration: 0.38, ease: 'power3.out' }, '<')
    }

    return () => {
      tl.kill()
      gsap.set(overlay, { scaleY: 0, transformOrigin: 'bottom' })
      gsap.set(mark, { autoAlpha: 0 })
      if (line) gsap.set(line, { scaleX: 0 })
    }
  }, [route])

  return (
    <>
      <a
        href="#main"
        className="btn"
        style={{ position: 'absolute', left: '-999px', top: 0 }}
        onClick={(e) => {
          e.preventDefault()
          const el = document.getElementById('main')
          el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
          el?.focus?.()
        }}
      >
        Skip to content
      </a>

      <div className="backdrop" aria-hidden="true" />
      <Cursor />
      <Nav />

      <main id="main" key={display.path}>
        {renderRoute(display)}
      </main>

      {display.parts[0] === 'admin' ? null : <Footer />}

      <div className="transition" ref={overlayRef} aria-hidden="true">
        <span className="transition__mark" ref={markRef}>
          ATHENA
        </span>
        <span className="transition__line" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
