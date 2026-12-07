import { useCallback, useEffect, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from './lib/gsap'
import { initLenis, startScroll, stopScroll, scrollToTarget, destroyLenis } from './lib/lenis'
import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import TrustBar from './components/TrustBar'
import Statement from './components/Statement'
import Projects from './components/Projects'
import Services from './components/Services'
import Method from './components/Method'
import Scores from './components/Scores'
import Team from './components/Team'
import Testimonials from './components/Testimonials'
import Contact from './components/Contact'
import Referral from './components/Referral'
import Footer from './components/Footer'

export default function App() {
  const [ready, setReady] = useState(false)
  const [brief, setBrief] = useState<string[]>([])
  const reduced = prefersReducedMotion()

  useEffect(() => {
    initLenis()
    stopScroll()
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh).catch(() => {})
    window.addEventListener('load', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      destroyLenis()
    }
  }, [])

  /* Révélations au scroll (une fois le préchargeur terminé) */
  useEffect(() => {
    if (!ready || reduced) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.to(el, {
          autoAlpha: 1,
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        })
      })
    })
    return () => ctx.revert()
  }, [ready, reduced])

  const onPreloaderDone = useCallback(() => {
    startScroll()
    setReady(true)
    if (window.location.hash) {
      window.setTimeout(() => scrollToTarget(window.location.hash), 120)
    }
  }, [])

  const toggleBrief = useCallback((id: string) => {
    setBrief((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]))
  }, [])

  return (
    <>
      <Preloader onDone={onPreloaderDone} />
      <Nav />
      <main id="main">
        <Hero ready={ready} reducedMotion={reduced} />
        <TrustBar />
        <Statement />
        <Projects />
        <Services brief={brief} onToggle={toggleBrief} />
        <Method />
        <Scores />
        <Team />
        <Testimonials />
        <Contact brief={brief} onToggle={toggleBrief} />
        <Referral />
      </main>
      <Footer />
    </>
  )
}
