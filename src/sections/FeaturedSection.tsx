import { featuredArticle } from '../content/articles'
import { categoryName } from '../content/site'
import { Link } from '../lib/router'

/**
 * SECTION 4 · Featured story — the cover piece of the issue.
 */
export default function FeaturedSection() {
  const article = featuredArticle()

  return (
    <section className="section featured" id="featured" aria-labelledby="featured-title">
      <span className="featured__numeral" aria-hidden="true">
        № I
      </span>

      <div className="featured__inner">
        <Link
          to={`/article/${article.slug}`}
          className="featured__media"
          data-cursor="READ"
          data-reveal-image
          aria-label={`Read: ${article.title}`}
        >
          <img src={article.cover} alt={article.coverAlt} loading="lazy" decoding="async" />
        </Link>

        <div className="featured__body reveal">
          <span className="featured__cat">
            Featured · {categoryName(article.category)}
          </span>
          <h2 className="featured__title" id="featured-title">
            <Link to={`/article/${article.slug}`}>{article.title}</Link>
          </h2>
          <p className="featured__excerpt">{article.excerpt}</p>
          <div className="featured__meta">
            <span>{article.displayDate}</span>
            <span>{article.readingTime}</span>
            <span>{article.author.name}</span>
          </div>
          <Link
            to={`/article/${article.slug}`}
            className="btn btn--crimson"
            data-magnetic
            data-cursor="READ"
          >
            Read story <span className="btn__arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
