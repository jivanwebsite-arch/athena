import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

/** Hairline scroll progress at the very top of the viewport. */
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          start: 0,
          end: 'max',
          scrub: 0.35,
        },
      },
    )
  })

  return <div className="scroll-progress" ref={ref} aria-hidden="true" />
}
