import { Link } from '../lib/router'

/**
 * SECTION 7 · Philosophy — the meaning behind the name.
 */
export default function PhilosophySection() {
  return (
    <section className="section philosophy" id="philosophy" aria-labelledby="phil-title">
      <div className="philosophy__glow" aria-hidden="true" />
      <div className="philosophy__grid">
        <div className="philosophy__media" data-reveal-image>
          <img
            src="img/athena/philosophy.jpg"
            alt="Ancient marble columns rising out of darkness, raked by a single beam of light"
            loading="lazy"
            decoding="async"
            data-parallax-img
          />
        </div>

        <div className="philosophy__body">
          <span className="u-label u-label--crimson reveal">The philosophy</span>
          <h2 className="philosophy__title" id="phil-title" data-carve>
            THE PURSUIT OF WISDOM <em>never ends.</em>
          </h2>
          <p className="philosophy__text reveal">
            Athena sprang into the world fully armed — but her first act was not war.
            It was invention: the olive tree, the loom, the argument won with reason.
            We took her name because strategy begins with attention, and every story
            worth printing is an act of careful looking.
          </p>
          <p className="philosophy__text reveal">
            HER ROMAN COUNTERPART, MINERVA, KEPT THE SAME WATCH: knowledge as craft,
            wisdom as practice. This journal is built in that spirit — ancient
            questions, modern sentences, and the courage to publish a thought before
            it has finished becoming certain.
          </p>
          <p className="philosophy__sign reveal">— The Editors of ATHENA</p>
          <Link to="/about" className="btn btn--gold reveal" data-magnetic>
            About the journal <span className="btn__arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
