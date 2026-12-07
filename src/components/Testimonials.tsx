import { askane } from '../content/askane'

export default function Testimonials() {
  const { testimonials } = askane
  return (
    <section
      className="section testimonials"
      id="temoignages"
      aria-labelledby="temoignages-title"
    >
      <div className="testimonials__head reveal">
        <h2 className="testimonials__title" id="temoignages-title">
          {testimonials.title}
        </h2>
      </div>

      <div className="testimonials__grid">
        {testimonials.items.map((t) => (
          <figure className="t-card reveal" key={t.name}>
            {t.image ? (
              <div className="t-card__media">
                <img src={t.image} alt={t.imageAlt ?? ''} loading="lazy" decoding="async" />
              </div>
            ) : null}
            <div className="t-card__body">
              <blockquote className="t-card__quote">{t.quote}</blockquote>
              <figcaption className="t-card__author">
                <span>
                  <span className="t-card__name">{t.name}</span>
                  <span className="t-card__role">{t.role}</span>
                </span>
                {t.logo ? (
                  <img
                    className="t-card__logo"
                    src={t.logo}
                    alt={t.logoAlt ?? ''}
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
    </section>
  )
}
