import { site, categories } from '../content/site'
import { articles } from '../content/articles'
import CountUp from '../components/CountUp'

/**
 * SECTION 3 · Editorial introduction — philosophy of the journal.
 */
export default function IntroSection() {
  const streams = new Set(articles.map((a) => a.stream ?? 'modern')).size

  return (
    <section className="section intro" id="intro" aria-labelledby="intro-title">
      <div className="ornament-meander" style={{ maxWidth: '82rem', margin: '0 auto 3rem' }} />
      <div className="intro__grid">
        <h2 className="intro__title" id="intro-title" data-reveal-words>
          A SPACE FOR THE <span className="accent">CURIOUS</span>{' '}
          <span className="gold">MIND.</span>
        </h2>

        <div className="intro__aside reveal">
          <p className="intro__statement" data-scrub-fill>
            ATHENA is an independent home for <em>thought that refuses to hurry</em> —
            stories, reflections, arguments and small revelations, published for
            readers who still believe a sentence can change the temperature of a room.
          </p>
          <div className="intro__meta">
            <span>
              <strong>Independent</strong> — no sponsors, no algorithm, no deadline but
              the truth.
            </span>
            <span>
              <strong>Curated</strong> — every piece is read, argued with, and edited by
              hand.
            </span>
          </div>
          <p className="intro__latin">Sapere aude — dare to know.</p>
        </div>
      </div>

      {/* Journal in numbers — Hotpress-style count-up figures */}
      <div className="intro__stats reveal">
        <div className="stat">
          <span className="stat__num">
            <CountUp value={articles.length} pad={2} />
          </span>
          <span className="stat__label">Stories published</span>
        </div>
        <div className="stat">
          <span className="stat__num">
            <CountUp value={categories.length} pad={2} />
          </span>
          <span className="stat__label">Topics covered</span>
        </div>
        <div className="stat">
          <span className="stat__num">
            <CountUp value={streams} pad={2} />
          </span>
          <span className="stat__label">Editorial streams</span>
        </div>
      </div>

      <p className="u-label" style={{ maxWidth: '82rem', margin: '3rem auto 0', textAlign: 'right' }}>
        {site.tagline}
      </p>
    </section>
  )
}
