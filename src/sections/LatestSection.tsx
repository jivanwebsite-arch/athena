import { latestArticles } from '../content/articles'
import StoryCard from '../components/StoryCard'
import { Link } from '../lib/router'

/**
 * SECTION 5 · Latest stories — asymmetric editorial grid.
 */
export default function LatestSection() {
  const stories = latestArticles()

  /* Deliberately varied card proportions */
  const variants = ['tall', 'default', 'default', 'default', 'default', 'wide'] as const

  return (
    <section className="section latest" id="latest" aria-labelledby="latest-title">
      <div className="latest__head">
        <h2 className="latest__title" id="latest-title" data-reveal-words>
          LATEST <em>stories</em>
        </h2>
        <Link to="/stories" className="latest__all">
          View all stories <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="latest__grid">
        {stories.map((article, i) => (
          <div key={article.slug} className="reveal">
            <StoryCard article={article} variant={variants[i] ?? 'default'} />
          </div>
        ))}
      </div>
    </section>
  )
}
