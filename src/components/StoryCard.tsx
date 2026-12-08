import type { Article } from '../content/articles'
import { categoryName } from '../content/site'
import { Link } from '../lib/router'

interface Props {
  article: Article
  /** Visual variant — cards are deliberately not all identical. */
  variant?: 'default' | 'tall' | 'wide'
}

/**
 * Editorial story card used on the homepage grid, the archive
 * and the related-stories row.
 */
export default function StoryCard({ article, variant = 'default' }: Props) {
  const mod = variant === 'default' ? '' : ` story--${variant}`
  return (
    <article className={`story${mod}`}>
      <Link
        to={`/article/${article.slug}`}
        className="story__media"
        data-cursor="READ"
        aria-label={`Read: ${article.title}`}
      >
        <img src={article.cover} alt={article.coverAlt} loading="lazy" decoding="async" />
      </Link>
      <span className="story__cat">{categoryName(article.category)}</span>
      <h3 className="story__title">
        <Link to={`/article/${article.slug}`}>{article.title}</Link>
      </h3>
      <p className="story__excerpt">{article.excerpt}</p>
      <div className="story__meta">
        <span>{article.displayDate}</span>
        <span>{article.readingTime}</span>
      </div>
    </article>
  )
}
