import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap'
import { useSectionTracking } from '../../hooks/useSectionTracking'
import { contact, site } from '../../content/site'
import { formatKulTime } from '../../lib/time'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import Magnetic from '../Magnetic'

interface Props {
  onActiveSection: (id: string) => void
}

export default function Contact({ onActiveSection }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const [clock, setClock] = useState(formatKulTime)

  useSectionTracking('contact', onActiveSection)

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatKulTime()), 20_000)
    return () => window.clearInterval(id)
  }, [])

  useGSAP(
    () => {
      if (prefersReducedMotion()) return

      gsap.from('.contact__headline .line-inner', {
        yPercent: 112,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.14,
        scrollTrigger: {
          trigger: '.contact__headline',
          start: 'top 78%',
          once: true,
        },
      })

      gsap.from(
        [
          '.contact__invitation',
          '.contact__email-row',
          '.contact__grid',
        ],
        {
          autoAlpha: 0,
          y: 36,
          duration: 1,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: {
            trigger: '.contact__inner',
            start: 'top 70%',
            once: true,
          },
        },
      )

      /* Slow orbital rotation, scrubbed by scroll */
      gsap.to('.contact__ring', {
        rotate: 120,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
    },
    { scope: rootRef },
  )

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  return (
    <section
      className="section contact"
      id="contact"
      ref={rootRef}
      aria-labelledby="contact-title"
    >
      <svg
        className="contact__ring"
        viewBox="0 0 600 600"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="300" cy="300" r="290" />
        <circle cx="300" cy="300" r="215" strokeDasharray="2 10" />
        <circle cx="300" cy="300" r="140" />
      </svg>

      <div className="section__inner contact__inner">
        <header className="section-head">
          <span className="section-head__index">05</span>
          <h2 className="section-head__title" id="contact-title">
            {contact.eyebrow}
          </h2>
        </header>

        <h3 className="contact__headline">
          <span className="line">
            <span className="line-inner">{contact.headline[0]}</span>
          </span>
          <span className="line">
            <span className="line-inner">
              <em>{contact.headline[1]}</em>
            </span>
          </span>
        </h3>

        <p className="contact__invitation">{contact.invitation}</p>

        <div className="contact__email-row">
          <a
            className="contact__email"
            href={`mailto:${site.email}`}
            data-cursor="link"
          >
            {site.email}
          </a>
          <Magnetic strength={0.3}>
            <button
              type="button"
              className="contact__copy-btn"
              onClick={copyEmail}
              data-cursor="link"
              aria-label={`Copy email address ${site.email}`}
            >
              {copied ? (
                <>
                  <Check aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </Magnetic>
        </div>

        <div className="contact__grid">
          <div>
            <h4 className="contact__col-title">{contact.socialsNote}</h4>
            <div className="contact__socials">
              {site.socials.map((social) => (
                <a
                  className="contact__social"
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-cursor="link"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
              {site.resumeUrl && (
                <a
                  className="contact__social"
                  href={site.resumeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-cursor="link"
                >
                  <span>Résumé</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="contact__col-title">Availability</h4>
            <span className="contact__availability">
              <span className="contact__availability-dot" aria-hidden="true" />
              {site.availability}
            </span>
            <p className="contact__detail">
              Taking on a small number of collaborations
              <strong>Begin a project →</strong>
            </p>
          </div>

          <div>
            <h4 className="contact__col-title">Studio</h4>
            <p className="contact__detail">
              Based in
              <strong>{site.location}</strong>
              Local time
              <strong>KUL {clock}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
