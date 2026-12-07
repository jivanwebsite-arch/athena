import { nav, site } from '../content/site'
import { scrollToTarget } from '../lib/lenis'
import Magnetic from './Magnetic'
import { ArrowUp } from 'lucide-react'

interface Props {
  onBackToTop: () => void
}

export default function Footer({ onBackToTop }: Props) {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <span className="footer__monogram" aria-hidden="true">
            A<span>/</span>M
          </span>

          <nav className="footer__nav" aria-label="Footer">
            {nav.slice(1).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-cursor="link"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget(`#${item.id}`)
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Magnetic strength={0.35}>
            <button
              type="button"
              className="back-to-top"
              onClick={onBackToTop}
              data-cursor="link"
            >
              <span>Back to top</span>
              <ArrowUp aria-hidden="true" />
            </button>
          </Magnetic>
        </div>

        <div className="footer__bottom">
          <span>
            © {year} {site.name} — All rights reserved
          </span>
          <span>
            Designed &amp; developed in <em>Kuala Lumpur</em>
          </span>
          <span>
            Typeset in <em>Cormorant Garamond</em> &amp; <em>Inter</em>
          </span>
        </div>
      </div>
    </footer>
  )
}
