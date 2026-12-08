import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { carveText, revealPageHead, revealWords, revealImage, parallax } from '../lib/motion'
import { site } from '../content/site'

/**
 * About ATHENA — the name, the mission, the Latin.
 */
export default function About() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const title = rootRef.current?.querySelector<HTMLElement>('.page-head__title')
      if (title) carveText(title)
      if (rootRef.current) revealPageHead(rootRef.current)

      rootRef.current?.querySelectorAll<HTMLElement>('[data-reveal-image]').forEach((el) => {
        revealImage(el)
      })
      rootRef.current?.querySelectorAll<HTMLElement>('[data-parallax-img]').forEach((el) => {
        parallax(el, 60)
      })

      const quote = rootRef.current?.querySelector<HTMLElement>('.about__quote p')
      if (quote) revealWords(quote, 0.1)

      gsap.utils.toArray<HTMLElement>('.reveal', rootRef.current ?? undefined).forEach((el) => {
        gsap.to(el, {
          autoAlpha: 1,
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef}>
      <header className="page-head">
        <div className="page-head__inner">
          <div className="page-head__kicker">
            <span className="u-label u-label--gold">Colophon</span>
          </div>
          <h1 className="page-head__title">
            ABOUT <em>ATHENA</em>
          </h1>
          <p className="page-head__sub">{site.tagline}</p>
        </div>
      </header>

      <section className="section about" aria-label="About the journal">
        <div className="about__hero">
          <div>
            <p className="about__statement reveal">
              ATHENA is an independent digital journal built at the intersection of{' '}
              <em>the ancient world and the unfinished present</em> — a place for
              personal stories, philosophical reflections, cultural arguments and
              creative writing that refuses the pace of the feed.
            </p>
            <p className="about__statement reveal">
              We publish for readers who underline sentences, argue in margins, and
              believe curiosity is a discipline. No sponsors. No trending tab. Only
              work that survives a second reading.
            </p>
          </div>
          <div className="about__media" data-reveal-image>
            <img
              src="img/athena/featured.jpg"
              alt="A manuscript, marble relief and brass compass arranged on black marble"
              loading="lazy"
              decoding="async"
              data-parallax-img
            />
          </div>
        </div>

        <div className="about__quote">
          <p>
            ANCIENT WISDOM. <span>MODERN PERSPECTIVES.</span> TIMELESS STORIES.
          </p>
          <div className="ornament-meander" aria-hidden="true" />
        </div>

        <div className="about__cols">
          <div className="about__col reveal">
            <h2 className="about__col-title">The name</h2>
            <p>
              <strong>Athena</strong> — goddess of wisdom, strategy and craft — sprang
              into the world armed, yet chose invention over force: the olive tree, the
              loom, the case argued and won.
            </p>
            <p>
              Her Roman counterpart <strong>Minerva</strong> kept the same watch over
              knowledge as practice. Between them they give the journal its brief:
              think clearly, make carefully, dare to know.
            </p>
          </div>

          <div className="about__col reveal">
            <h2 className="about__col-title">The mission</h2>
            <p>
              To publish writing with <strong>weight</strong> — essays that argue,
              stories that linger, reflections that earn their silence.
            </p>
            <p>
              Ancient questions in modern sentences: what is a good life, what deserves
              memory, what should we refuse to forget?
            </p>
          </div>

          <div className="about__col reveal">
            <h2 className="about__col-title">The Latin</h2>
            <div className="about__latin">
              <p className="about__latin-item">
                Memento vivere <span>—</span> <em>remember to live.</em>
              </p>
              <p className="about__latin-item">
                Sapere aude <span>—</span> <em>dare to know.</em>
              </p>
              <p className="about__latin-item">
                Tempus fugit <span>—</span> <em>time flies; write it down.</em>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
