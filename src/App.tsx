import { useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from './lib/gsap'

import { initLenis, destroyLenis, stopScroll, startScroll, scrollToTarget } from './lib/lenis'
import { prefersReducedMotion } from './lib/gsap'
import { nav, projects, type Project } from './content/site'

import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Grain from './components/Grain'
import ScrollProgress from './components/ScrollProgress'
import Nav from './components/Nav'
import MenuOverlay from './components/MenuOverlay'
import Hero from './components/sections/Hero'
import TrustBar from './components/TrustBar'
import About from './components/sections/About'
import Marquee from './components/sections/Marquee'
import Expertise from './components/sections/Expertise'
import Work from './components/sections/Work'
import Experience from './components/sections/Experience'
import Testimonials from './components/Testimonials'
import Contact from './components/sections/Contact'
import Footer from './components/Footer'
import CaseStudy from './components/CaseStudy'

export default function App() {
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [activeSection, setActiveSection] = useState('home')

  /* Smooth scroll lifecycle ------------------------------------------- */
  useEffect(() => {
    initLenis()
    // The preloader owns the scroll lock for the first moments
    stopScroll()
    return () => destroyLenis()
  }, [])

  /* Lock page scroll while overlays are open --------------------------- */
  useEffect(() => {
    if (menuOpen || activeProject) {
      stopScroll()
      document.documentElement.style.overflow = 'hidden'
    } else {
      startScroll()
      document.documentElement.style.overflow = ''
    }
  }, [menuOpen, activeProject])

  /* Deep links: open a case study or section straight from the URL hash -- */
  useEffect(() => {
    if (!ready) return
    const id = window.location.hash.replace('#', '')
    if (!id) return
    const match = projects.find((p) => p.id === id)
    if (match) {
      setActiveProject(match)
    } else if (nav.some((n) => n.id === id && n.id !== 'home')) {
      // Let the hero entrance breathe, then travel to the section
      const t = window.setTimeout(() => scrollToTarget(`#${id}`), 1900)
      return () => window.clearTimeout(t)
    }
  }, [ready])

  /* Refresh scroll measurements once webfonts are in -------------------- */
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {})
  }, [])

  const openProject = useCallback((id: string) => {
    const match = projects.find((p) => p.id === id)
    if (!match) return
    setActiveProject(match)
    window.history.replaceState(null, '', `#${match.id}`)
  }, [])

  const closeProject = useCallback(() => {
    setActiveProject(null)
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    )
  }, [])

  const goTo = useCallback((id: string) => {
    setMenuOpen(false)
    // wait one frame so the menu unlock settles before scrolling
    requestAnimationFrame(() => {
      if (id === 'home') {
        scrollToTarget(0)
      } else {
        scrollToTarget(`#${id}`, 0)
      }
    })
  }, [])

  /* Keyboard: Escape closes the topmost overlay ------------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (activeProject) closeProject()
      else if (menuOpen) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeProject, menuOpen, closeProject])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Grain />
      <Cursor />
      <ScrollProgress />
      <Nav
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((v) => !v)}
        activeSection={activeSection}
      />
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={goTo}
      />

      <main id="main">
        <Hero
          ready={ready}
          onActiveSection={setActiveSection}
          reducedMotion={prefersReducedMotion()}
        />
        <TrustBar />
        <About onActiveSection={setActiveSection} />
        <Marquee />
        <Expertise onActiveSection={setActiveSection} />
        <Work onActiveSection={setActiveSection} onOpenProject={openProject} />
        <Experience onActiveSection={setActiveSection} />
        <Testimonials />
        <Contact onActiveSection={setActiveSection} />
      </main>

      <Footer onBackToTop={() => scrollToTarget(0)} />

      <CaseStudy
        project={activeProject}
        onClose={closeProject}
        onNext={openProject}
      />

      <Preloader
        onComplete={() => setReady(true)}
        reducedMotion={prefersReducedMotion()}
      />
    </>
  )
}
