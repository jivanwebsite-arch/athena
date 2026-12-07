import { askane } from '../content/askane'

export default function TrustBar() {
  return (
    <div className="trust" aria-label={askane.trust.label}>
      <div className="trust__inner">
        <div className="trust__head">
          <span className="trust__label">{askane.trust.label}</span>
          <span className="trust__sub">{askane.trust.sub}</span>
        </div>
        <ul className="trust__grid">
          {askane.trust.logos.map((logo) => (
            <li className="trust__item" key={logo.name}>
              <img src={logo.src} alt={logo.name} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
