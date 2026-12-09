import { useRef } from 'react'
import { useGSAP } from '../lib/gsap'
import { carveText, revealOnScroll, revealPageHead } from '../lib/motion'
import { articles } from '../content/articles'
import { categories, categoryName } from '../content/site'
import { Link } from '../lib/router'
import StoryCard from '../components/StoryCard'

interface Props {
  /** Optional category slug — arrives from #/category/:slug */
  category?: string
}

/**
 * Stories archive — filterable grid. Filtering is URL-driven:
 * chips link to #/stories and #/category/:slug so state always
 * matches the address bar.
 */
export default function Stories({ category }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const active = category && categories.some((c) => c.slug === category) ? category : null
  const list = active ? articles.filter((a) => a.category === active) : articles

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const title = root.querySelector<HTMLElement>('.page-head__title')
      if (title) carveText(title)
      revealPageHead(root)
      revealOnScroll(root.querySelectorAll('.stream__head'), 'top 92%')
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef}>
      <header className="page-head">
        <div className="page-head__inner">
          <div className="page-head__kicker">
            <span className="u-label u-label--gold">
              {active ? categoryName(active) : 'The archive'}
            </span>
          </div>
          <h1 className="page-head__title">
            {active ? (
              <>
                {categoryName(active).split(' ')[0]}{' '}
                <em>{categoryName(active).split(' ').slice(1).join(' ') || 'stories'}</em>
              </>
            ) : (
              <>
                THE <em>stories</em>
              </>
            )}
          </h1>
          <p className="page-head__sub">
            {active
              ? `Every piece filed under ${categoryName(active).toLowerCase()}.`
              : 'All essays, reflections and fragments — newest first.'}
          </p>
        </div>
      </header>

      <section className="archive" aria-label="Stories">
        <nav className="archive__filters" aria-label="Filter by category">
          <Link
            to="/stories"
            className={`chip${!active ? ' is-active' : ''}`}
            aria-current={!active ? 'page' : undefined}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className={`chip${active === c.slug ? ' is-active' : ''}`}
              aria-current={active === c.slug ? 'page' : undefined}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <p className="archive__count">
          <strong>{String(list.length).padStart(2, '0')}</strong>{' '}
          {list.length === 1 ? 'story' : 'stories'} in the journal
        </p>

        {list.length === 0 ? (
          <p className="archive__empty">No stories here yet — the owl is still writing.</p>
        ) : !active ? (
          /* Unfiltered: the two editorial streams, each with its own voice */
          <div className="streams">
            <section className="stream stream--ancient" aria-label="Ancient Wisdom">
              <header className="stream__head">
                <span className="stream__num" aria-hidden="true">
                  I
                </span>
                <div>
                  <h2 className="stream__title">Ancient Wisdom</h2>
                  <p className="stream__sub">Classical and mythological essays</p>
                </div>
              </header>
              <div className="archive__grid">
                {list
                  .filter((a) => (a.stream ?? 'modern') === 'ancient')
                  .map((article, i) => (
                    <div key={article.slug} className="reveal">
                      <StoryCard
                        article={article}
                        variant={i % 3 === 0 ? 'tall' : i % 3 === 2 ? 'wide' : 'default'}
                      />
                    </div>
                  ))}
              </div>
            </section>

            <section className="stream stream--modern" aria-label="Modern Perspectives">
              <header className="stream__head">
                <span className="stream__num" aria-hidden="true">
                  II
                </span>
                <div>
                  <h2 className="stream__title">Modern Perspectives</h2>
                  <p className="stream__sub">Contemporary commentary and craft</p>
                </div>
              </header>
              <div className="archive__grid">
                {list
                  .filter((a) => (a.stream ?? 'modern') === 'modern')
                  .map((article, i) => (
                    <div key={article.slug} className="reveal">
                      <StoryCard
                        article={article}
                        variant={i % 4 === 1 ? 'wide' : 'default'}
                      />
                    </div>
                  ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="archive__grid">
            {list.map((article, i) => (
              <div key={article.slug} className="reveal">
                <StoryCard
                  article={article}
                  variant={i % 5 === 0 ? 'tall' : i % 5 === 3 ? 'wide' : 'default'}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
