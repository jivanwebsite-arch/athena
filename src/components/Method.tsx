import { askane } from '../content/askane'

export default function Method() {
  const { method } = askane
  return (
    <section className="section method" id="methode" aria-labelledby="methode-title">
      <div className="method__head reveal">
        <h2 className="method__title" id="methode-title">
          {method.title1}
          <span className="line2">{method.title2}</span>
        </h2>
        <p className="method__sub">{method.sub}</p>
      </div>

      <div className="method__grid">
        {method.steps.map((step) => (
          <article className="method-card reveal" key={step.index}>
            <span className="method-card__index grad-text">{step.index}</span>
            <h3 className="method-card__title">{step.title}</h3>
            <p className="method-card__desc">{step.description}</p>
            <div className="method-card__illo" aria-hidden="true">
              <img src={step.image} alt="" loading="lazy" decoding="async" />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
