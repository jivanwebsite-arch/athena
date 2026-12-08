import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { revealWords, revealImage, parallax, scrubFillWords, refreshAfterLayout } from '../lib/motion'
import HeroSection from '../sections/HeroSection'
import IntroSection from '../sections/IntroSection'
import FeaturedSection from '../sections/FeaturedSection'
import LatestSection from '../sections/LatestSection'
import CategoriesSection from '../sections/CategoriesSection'
import PhilosophySection from '../sections/PhilosophySection'
import TenetsSection from '../sections/TenetsSection'
import Marquee from '../components/Marquee'
import { marquee } from '../content/site'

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
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef}>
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
      <CategoriesSection />
      <PhilosophySection />
      <TenetsSection />
    </div>
  )
}
