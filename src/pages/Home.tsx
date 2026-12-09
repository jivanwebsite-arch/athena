import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { revealWords, revealImage, parallax, scrubFillWords, carveText, refreshAfterLayout } from '../lib/motion'
import HeroSection from '../sections/HeroSection'
import IntroSection from '../sections/IntroSection'
import FeaturedSection from '../sections/FeaturedSection'
import LatestSection from '../sections/LatestSection'
import CategoriesSection from '../sections/CategoriesSection'
import PhilosophySection from '../sections/PhilosophySection'
import TenetsSection from '../sections/TenetsSection'
import Marquee from '../components/Marquee'
import ChapterRail from '../components/ChapterRail'
import { marquee } from '../content/site'
import { articles } from '../content/articles'
import ImageMarquee from '../components/ImageMarquee'

/**
 * Homepage — nine movements: nav, hero, marquee, intro,
 * featured, latest, categories, philosophy, footer.
 */
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const scope = rootRef.current
      if (!scope) return

      /* word-by-word heading reveals */
      scope.querySelectorAll<HTMLElement>('[data-reveal-words]').forEach((el) => {
        revealWords(el)
      })

      /* "The Inscription" — light chisels key titles out of darkness */
      scope.querySelectorAll<HTMLElement>('[data-carve]').forEach((el) => {
        carveText(el)
      })

      /* scroll-scrubbed manifesto fill — typography driven by progress */
      scope.querySelectorAll<HTMLElement>('[data-scrub-fill]').forEach((el) => {
        scrubFillWords(el)
      })

      /* featured numeral drifts against the scroll */
      if (!prefersReducedMotion()) {
        gsap.to('.featured__numeral', {
          y: -80,
          rotation: -5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.featured',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        })
      }

      /* Environmental continuity: the fixed backdrop shifts with the
         chapter you are reading — black ↔ charcoal, no hard edges. */
      if (!prefersReducedMotion()) {
        const backdrop = document.querySelector<HTMLElement>('.backdrop')
        if (backdrop) {
          const shifts: Array<[string, string, string]> = [
            ['.featured', '#141210', '#0a0908'],
            ['.latest', '#0a0908', '#141210'],
            ['.catlist', '#141210', '#0a0908'],
            ['.philosophy', '#0a0908', '#141210'],
          ]
          shifts.forEach(([sel, enter, back]) => {
            ScrollTrigger.create({
              trigger: sel,
              start: 'top 60%',
              onEnter: () =>
                gsap.to(backdrop, { backgroundColor: enter, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }),
              onEnterBack: () =>
                gsap.to(backdrop, { backgroundColor: back, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }),
            })
          })
        }
      }

      /* keep pin distances honest once fonts/images settle */
      refreshAfterLayout()

      /* clip-path image reveals */
      scope.querySelectorAll<HTMLElement>('[data-reveal-image]').forEach((el) => {
        revealImage(el)
      })

      /* scroll parallax inside image frames */
      scope.querySelectorAll<HTMLElement>('[data-parallax-img]').forEach((el) => {
        parallax(el, 70)
      })

      /* staggered element reveals — each with its own trigger */
      gsap.utils.toArray<HTMLElement>('.reveal', scope).forEach((el) => {
        gsap.to(el, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef}>
      <ChapterRail />
      <HeroSection />

      <Marquee
        items={marquee.row1}
        variants={['default', 'gold', 'crimson', 'outline', 'serif']}
        duration={42}
      />
      <Marquee
        items={marquee.row2}
        variants={['outline', 'crimson', 'gold', 'serif', 'default', 'gold', 'crimson', 'outline', 'serif']}
        duration={52}
        reverse
      />

      <IntroSection />
      <FeaturedSection />
      <LatestSection />
      <ImageMarquee images={articles.map((a) => ({ src: a.cover, alt: a.coverAlt }))} />
      <CategoriesSection />
      <PhilosophySection />
      <TenetsSection />
    </div>
  )
}
