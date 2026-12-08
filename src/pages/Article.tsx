import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { revealWords, revealImage, revealOnScroll } from '../lib/motion'
import { takeCardRect } from '../lib/viewTransition'
import {
  getArticle,
  adjacentArticles,
  relatedArticles,
} from '../content/articles'
import { categoryName } from '../content/site'
import { Link } from '../lib/router'
import ArticleBody from '../components/ArticleBody'
import ReadingProgress from '../components/ReadingProgress'
import StoryCard from '../components/StoryCard'

/**
 * Article reading experience — elegant serif, comfortable measure,
 * progress bar, prev/next and related stories. Body stays calm.
 */
export default function ArticlePage({ slug }: { slug: string }) {
  const rootRef = useRef<HTMLElement>(null)
  const article = getArticle(slug)

  useGSAP(
    () => {
      if (!article) return
      const title = rootRef.current?.querySelector<HTMLElement>('.post__title')
      if (title) revealWords(title, 0.05)
      if (rootRef.current) {
        revealOnScroll(rootRef.current.querySelectorAll('.post__body > *'), 'top 92%')
        revealOnScroll(
          rootRef.current.querySelectorAll('.post__tags, .post__author, .pn, .post__related-grid > *'),
          'top 93%',
        )
      }
      const hero = rootRef.current?.querySelector<HTMLElement>('.post__hero-frame')
      const from = takeCardRect(slug)
      if (hero && from && !prefersReducedMotion()) {
        /* Shared element: the essay's hero grows out of the card cover
           the reader just clicked (delayed to ride the curtain lift). */
        const to = hero.getBoundingClientRect()
        if (to.width > 0) {
          gsap.fromTo(
            hero,
            {
              x: from.left - to.left,
              y: from.top - to.top,
              scaleX: from.width / to.width,
              scaleY: from.height / to.height,
              transformOrigin: 'top left',
            },
            {
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 1,
              delay: 0.5,
              ease: 'expo.out',
              immediateRender: true,
            },
          )
        } else if (hero) {
          revealImage(hero)
        }
      } else if (hero) {
        revealImage(hero)
      }
      if (prefersReducedMotion()) return
      rootRef.current
        ?.querySelectorAll<HTMLElement>('.post__head-inner > .post__cat, .post__head-inner > .post__dek, .post__head-inner > .post__meta')
        .forEach((el, i) => {
          // gentle entrance for header furniture only
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.15 + i * 0.1, ease: 'power3.out' },
          )
        })
    },
    { scope: rootRef },
  )

  if (!article) {
    return (
      <section className="notfound">
        <div>
          <h1 className="notfound__title">404</h1>
          <p className="notfound__text">This story has not been written — or not yet published.</p>
          <Link to="/stories" className="btn btn--gold">
            Browse the stories <span className="btn__arrow">→</span>
          </Link>
        </div>
      </section>
    )
  }

  const { prev, next } = adjacentArticles(slug)
  const related = relatedArticles(article, 3)
  const initials = article.author.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <article className="post" ref={rootRef}>
      <ReadingProgress />

      <header className="post__head">
        <div className="post__head-inner">
          <Link to={`/category/${article.category}`} className="post__cat">
            {categoryName(article.category)}
          </Link>
          <h1 className="post__title">{article.title}</h1>
          <p className="post__dek">{article.excerpt}</p>
          <div className="post__meta">
            <span>{article.displayDate}</span>
            <span>{article.readingTime}</span>
            <span>
              By <strong>{article.author.name}</strong>
            </span>
          </div>
        </div>
      </header>

      <div className="post__hero">
        <div className="post__hero-frame">
          <img src={article.cover} alt={article.coverAlt} fetchPriority="high" decoding="async" />
        </div>
        <p className="post__caption">{article.coverAlt}</p>
      </div>

      <ArticleBody blocks={article.body} />

      <footer className="post__footer">
        <div className="post__tags" aria-label="Tags">
          {article.tags.map((tag) => (
            <span key={tag} className="post__tag">
              #{tag}
            </span>
          ))}
        </div>

        <div className="post__author">
          <span className="post__author-mark" aria-hidden="true">
            {initials}
          </span>
          <div>
            <p className="post__author-name">{article.author.name}</p>
            <p className="post__author-role">{article.author.role}</p>
            <p className="post__author-bio">{article.author.bio}</p>
          </div>
        </div>
      </footer>

      <nav className="post__nav" aria-label="More stories">
        {prev ? (
          <Link to={`/article/${prev.slug}`} className="pn pn--prev" data-cursor="READ">
            <span className="pn__dir">← Previous</span>
            <span className="pn__title">{prev.title}</span>
          </Link>
        ) : (
          <span className="pn">
            <span className="pn__dir">← Previous</span>
            <span className="pn__empty">You are at the first story.</span>
          </span>
        )}
        {next ? (
          <Link to={`/article/${next.slug}`} className="pn pn--next" data-cursor="READ">
            <span className="pn__dir">Next →</span>
            <span className="pn__title">{next.title}</span>
          </Link>
        ) : (
          <span className="pn pn--next">
            <span className="pn__dir">Next →</span>
            <span className="pn__empty">You are at the latest story.</span>
          </span>
        )}
      </nav>

      <section className="post__related" aria-labelledby="related-title">
        <div className="post__related-head">
          <h2 id="related-title">Related stories</h2>
        </div>
        <div className="post__related-grid">
          {related.map((a) => (
            <div key={a.slug} className="reveal">
              <StoryCard article={a} />
            </div>
          ))}
        </div>
      </section>
    </article>
  )
}
