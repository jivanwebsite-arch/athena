import { askane, icons, type ServiceItem } from '../content/askane'
import { scrollToTarget } from '../lib/lenis'

interface Props {
  brief: string[]
  onToggle: (id: string) => void
}

const euro = (n: number) => `${n.toLocaleString('fr-FR')} €`

export default function Services({ brief, onToggle }: Props) {
  const { services } = askane

  const selected = services.items.filter((s) => brief.includes(s.id))
  const total = selected.reduce((sum, s) => sum + s.priceValue, 0)

  return (
    <section className="section services" id="offres" aria-labelledby="offres-title">
      <div className="services__head reveal">
        <h2 className="services__title" id="offres-title">
          {services.title1}
          <span className="break">{services.title2}</span>
        </h2>
        <p className="services__sub">{services.sub}</p>
      </div>

      <div className="services__chips reveal" role="list" aria-label="Aller à un service">
        {services.items.map((s) => (
          <button
            key={s.id}
            type="button"
            className="services__chip"
            onClick={() => scrollToTarget(`#svc-${s.id}`)}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="services__grid">
        {services.items.map((s) => (
          <ServiceCard
            key={s.id}
            service={s}
            selected={brief.includes(s.id)}
            onToggle={() => onToggle(s.id)}
          />
        ))}
      </div>

      {/* Panneau « Mon brief » */}
      <div className="services__grid" style={{ marginTop: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
        <div className="service-card reveal" style={{ gridColumn: '1 / -1' }} id="brief">
          <div className="brief-panel__head">
            <span className="brief-panel__title">{services.brief.title}</span>
          </div>

          {selected.length === 0 ? (
            <p className="brief-panel__empty">{services.brief.empty}</p>
          ) : (
            <div className="brief-panel__list">
              {selected.map((s) => (
                <div className="brief-panel__item" key={s.id}>
                  <span className="brief-panel__item-name">{s.title}</span>
                  <span className="brief-panel__item-price">
                    {euro(s.priceValue)}
                    {s.priceSuffix}
                  </span>
                  <button
                    type="button"
                    className="brief-panel__remove"
                    aria-label={`Retirer ${s.title}`}
                    onClick={() => onToggle(s.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="brief-panel__total">
            <span>
              <span className="brief-panel__total-label">{services.brief.totalLabel}</span>
              <span className="brief-panel__total-value">{euro(total)} HT</span>
            </span>
          </div>

          <button
            type="button"
            className="btn btn--dark brief-panel__cta"
            onClick={() => scrollToTarget('#contact')}
          >
            <span>{services.brief.cta}</span>
            <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

function ServiceCard({
  service: s,
  selected,
  onToggle,
}: {
  service: ServiceItem
  selected: boolean
  onToggle: () => void
}) {
  return (
    <article
      className={`service-card reveal${selected ? ' is-selected' : ''}`}
      id={`svc-${s.id}`}
    >
      <div className="service-card__top">
        <span className="service-card__number">{s.number}</span>
        <span className="service-card__category">{s.category}</span>
      </div>

      <h3 className="service-card__title">{s.title}</h3>
      {'kicker' in s && s.kicker ? (
        <p className="service-card__kicker">{s.kicker}</p>
      ) : null}
      <p className="service-card__desc">{s.description}</p>

      <div className="service-card__illo" aria-hidden="true">
        <img src={s.illustration} alt="" loading="lazy" decoding="async" />
      </div>

      <div className="service-card__price-row">
        <span>
          <span className="service-card__from">à partir de</span>
          <span className="service-card__price">
            {s.price}
            {s.priceSuffix}
          </span>
        </span>
        <span className="service-card__time">{s.time}</span>
      </div>

      <div className="service-card__actions">
        <button
          type="button"
          className="btn btn--dark"
          aria-pressed={selected}
          onClick={onToggle}
        >
          <span>{selected ? 'Retirer du brief' : '+ Ajouter au brief'}</span>
          <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
        </button>
        <a
          className="btn btn--light"
          href="https://www.askane.agency/offres#services"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Découvrir</span>
          <img className="btn__icon" src={icons.arrowDark} alt="" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
