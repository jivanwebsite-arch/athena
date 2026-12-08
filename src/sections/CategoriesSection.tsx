import { categories } from '../content/site'
import { categoryCount } from '../content/articles'
import { Link } from '../lib/router'

/**
 * SECTION 6 · Categories — bold typographic rows with crimson fill.
 */
export default function CategoriesSection() {
  return (
    <section className="section catlist" id="topics" aria-labelledby="cats-title">
      <div className="catlist__head">
        <h2 className="catlist__title" id="cats-title" data-reveal-words>
          EXPLORE BY <em>topic</em>
        </h2>
        <span className="u-label">Six ways into the journal</span>
      </div>

      <div className="catlist__rows">
        {categories.map((cat, i) => {
          const count = categoryCount(cat.slug)
          return (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="catrow reveal"
              data-cursor="EXPLORE"
              data-preview={cat.image}
            >
              <span className="catrow__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="catrow__name">{cat.name}</span>
              <span className="catrow__count">
                {count} {count === 1 ? 'story' : 'stories'}
              </span>
              <span className="catrow__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
