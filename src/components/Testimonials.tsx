import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { testimonials } from '../content/site'

/**
 * Client quotes — placeholder content (see site.ts). To remove this
 * section entirely, delete <Testimonials /> from App.tsx.
 */
export default function Testimonials() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.testimonial', {
        autoAlpha: 0,
        y: 44,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: '.testimonials__grid',
          start: 'top 78%',
          once: true,
        },
      })
    },
    { scope: rootRef },
  )

  if (!testimonials.length) return null

  return (
    <section
      className="section testimonials"
      id="testimonials"
      ref={rootRef}
      aria-labelledby="testimonials-title"
    >
      <div className="section__inner">
        <header className="section-head">
          <span className="section-head__index">—</span>
          <h2 className="section-head__title" id="testimonials-title">
            Kind words
          </h2>
          <p className="section-head__aside">
            What collaborators say after launch day.
          </p>
        </header>

        <div className="testimonials__grid">
          {testimonials.map((item) => (
            <blockquote className="testimonial" key={item.name}>
              <span className="testimonial__mark" aria-hidden="true">
                “
              </span>
              <p className="testimonial__quote">{item.quote}</p>
              <footer className="testimonial__author">
                <cite className="testimonial__name">{item.name}</cite>
                <span className="testimonial__role">{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
