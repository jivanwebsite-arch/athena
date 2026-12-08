import { useRef } from 'react'
import { useGSAP } from '../lib/gsap'
import { revealWords } from '../lib/motion'
import { categories } from '../content/site'
import { categoryCount } from '../content/articles'
import { Link } from '../lib/router'

/**
 * Categories index — six expressive typographic blocks.
 */
export default function Categories() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const title = rootRef.current?.querySelector<HTMLElement>('.page-head__title')
      if (title) revealWords(title, 0.05)
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef}>
      <header className="page-head">
        <div className="page-head__inner">
          <div className="page-head__kicker">
            <span className="u-label u-label--gold">Index</span>
          </div>
          <h1 className="page-head__title">
            THE <em>categories</em>
          </h1>
          <p className="page-head__sub">
            Six doors into the same house — choose the one that suits your mood.
          </p>
        </div>
      </header>

      <section className="catpage" aria-label="Categories">
        <div className="catpage__grid">
          {categories.map((cat, i) => {
            const count = categoryCount(cat.slug)
            return (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="catcard reveal"
                data-cursor="EXPLORE"
              >
                <span className="catcard__num">{String(i + 1).padStart(2, '0')} / 06</span>
                <span className="catcard__name">{cat.name}</span>
                <p className="catcard__desc">{cat.description}</p>
                <span className="catcard__foot">
                  <span className="catcard__count">
                    <strong>{String(count).padStart(2, '0')}</strong>{' '}
                    {count === 1 ? 'story' : 'stories'}
                  </span>
                  <span className="catcard__arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
