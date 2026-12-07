import { askane } from '../content/askane'
import { scrollToTarget } from '../lib/lenis'

const navLinks = [
  { href: '#projets', label: 'Projets' },
  { href: '#offres', label: 'Offres' },
  { href: '#methode', label: 'Méthode' },
  { href: '#contact', label: 'Contact' },
]

const projectLinks = askane.projects.items.slice(0, 4).map((p) => ({
  href: p.url,
  label: p.title,
}))

export default function Footer() {
  const { footer } = askane

  return (
    <footer className="footer" id="footer">
      <div className="footer__inner">
        <div className="footer__top reveal">
          <div>
            <h2 className="footer__headline">{footer.headline}</h2>
            <p className="footer__sub">{footer.sub}</p>
          </div>
          <button
            type="button"
            className="btn btn--light"
            onClick={() => scrollToTarget('#contact')}
          >
            <span>{footer.cta}</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        <div className="footer__cols reveal">
          <div>
            <p className="footer__col-title">{footer.navTitle}</p>
            <nav className="footer__col-links" aria-label="Pied de page">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  className="footer__col-link"
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToTarget(l.href)
                  }}
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <p className="footer__col-title">{footer.projectsTitle}</p>
            <div className="footer__col-links">
              {projectLinks.map((l) => (
                <a
                  key={l.href}
                  className="footer__col-link"
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="footer__col-title">{footer.legalTitle}</p>
            <div className="footer__col-links">
              <a
                className="footer__col-link"
                href={askane.legalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Mentions légales
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>{footer.copyright}</span>
          <button
            type="button"
            className="footer__back-top"
            onClick={() => scrollToTarget('#home')}
          >
            <span>{footer.backTop}</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          {askane.wordmark}
        </div>
      </div>
    </footer>
  )
}
