import { useRef } from 'react'
import { useGSAP } from '../lib/gsap'
import { revealOnScroll, revealWords } from '../lib/motion'
import { site, nav, categories } from '../content/site'
import { Link } from '../lib/router'

export default function Footer() {
  const footRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const wordmark = footRef.current?.querySelector<HTMLElement>('.footer__wordmark')
      if (wordmark) revealWords(wordmark)
      const cols = footRef.current?.querySelectorAll('.footer__cols > div')
      if (cols?.length) revealOnScroll(cols, 'top 93%')
    },
    { scope: footRef },
  )

  return (
    <footer className="footer" ref={footRef}>
      <div className="footer__top">
        <p className="footer__motto">
          Ancient wisdom, <span>modern perspectives</span>, timeless stories — an
          independent journal for the curious mind.
        </p>
        <Link to="/about" className="btn btn--ghost">
          About ATHENA <span className="btn__arrow">→</span>
        </Link>
      </div>

      <div className="footer__cols">
        <div>
          <p className="footer__col-title">Navigate</p>
          <div className="footer__col-links">
            {nav.map((item) => (
              <Link key={item.to} to={item.to} className="footer__col-link">
                {item.label.charAt(0) + item.label.slice(1).toLowerCase()}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="footer__col-title">Topics</p>
          <div className="footer__col-links">
            {categories.map((c) => (
              <Link key={c.slug} to={`/category/${c.slug}`} className="footer__col-link">
                {c.name.charAt(0) + c.name.slice(1).toLowerCase()}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="footer__col-title">Colophon</p>
          <div className="footer__col-links">
            <Link to="/admin" className="footer__col-link">
              Editorial Desk
            </Link>
            <span className="footer__col-link" style={{ fontStyle: 'italic', color: 'var(--grey)' }}>
              {site.motto}
            </span>
            <span className="footer__col-link" style={{ fontStyle: 'italic', color: 'var(--grey)' }}>
              {site.motto2}
            </span>
          </div>
        </div>
      </div>

      <div className="footer__wordmark" aria-hidden="true">
        ATHENA
      </div>

      <div className="footer__bottom">
        <span>{site.copyright}</span>
        <span>Set in Cinzel, Cormorant &amp; Space Grotesk</span>
        <a
          href="#top"
          className="footer__top-link"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  )
}
