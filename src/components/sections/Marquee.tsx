import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { marqueeWords } from '../../content/site'

/**
 * Editorial marquee — seamless loop plus velocity-driven skew that
 * reacts to how hard the user is scrolling.
 */
export default function Marquee() {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const track = trackRef.current
      if (!track) return

      if (prefersReducedMotion()) return

      const loop = gsap.to(track, {
        xPercent: -50,
        duration: 34,
        ease: 'none',
        repeat: -1,
      })

      /* Velocity skew — snaps back to rest once scrolling settles */
      const items = track.querySelectorAll<HTMLElement>('.marquee__item')
      const skewTo = gsap.quickTo(items, 'skewX', {
        duration: 0.5,
        ease: 'power3.out',
      })
      const settleCall = gsap.delayedCall(0.3, () => skewTo(0))

      const st = ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-7, 7, self.getVelocity() / -280)
          skewTo(v)
          settleCall.restart(true)
        },
      })

      return () => {
        settleCall.kill()
        st.kill()
        loop.kill()
        gsap.set(items, { skewX: 0 })
      }
    },
    { scope: rootRef },
  )

  const half = [...marqueeWords, ...marqueeWords]

  return (
    <div className="marquee" ref={rootRef} aria-hidden="true">
      <div className="marquee__track" ref={trackRef}>
        {[0, 1].map((rep) =>
          half.map((word, i) => (
            <span
              className={`marquee__item${i % 3 === 1 ? ' solid' : ''}`}
              key={`${rep}-${i}`}
            >
              {word}
            </span>
          )),
        )}
      </div>
    </div>
  )
}
