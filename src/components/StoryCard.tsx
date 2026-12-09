import type { Article } from '../content/articles'
import { categoryName } from '../content/site'
import { Link } from '../lib/router'
import { prefersReducedMotion } from '../lib/gsap'
import { rememberCardRect } from '../lib/viewTransition'

interface Props {
  article: Article
  /** Visual variant — cards are deliberately not all identical. */
  variant?: 'default' | 'tall' | 'wide'
}

/**
 * Editorial story card used on the homepage grid, the archive
 * and the related-stories row. Carries its stream chip (Ancient /
 * Modern), a magnetic media cue, and the shared-element rect used
 * when the essay opens.
 */
export default function StoryCard({ article, variant = 'default' }: Props) {
  const mod = variant === 'default' ? '' : ` story--${variant}`
  const stream = article.stream ?? 'modern'
  return (
    <article className={`story story--${stream}${mod}`} data-tilt="5">
      <Link
        to={`/article/${article.slug}`}
        className="story__media"
        data-cursor="READ"
        data-magnetic="0.07"
        aria-label={`Read: ${article.title}`}
        onClick={(e) => {
          if (prefersReducedMotion()) return
          rememberCardRect(article.slug, e.currentTarget)
        }}
      >
        <img src={article.cover} alt={article.coverAlt} loading="lazy" decoding="async" />
        <span className={`story__stream story__stream--${stream}`} aria-hidden="true">
          {stream === 'ancient' ? 'Ancient' : 'Modern'}
        </span>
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
