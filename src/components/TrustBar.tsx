import { clients } from '../content/site'

/** Slim collaboration band beneath the hero — Askane-style trust strip. */
export default function TrustBar() {
  return (
    <div className="trust" aria-label="Selected collaborations">
      <div className="trust__inner">
        <span className="trust__label">Selected collaborations</span>
        <ul className="trust__list">
          {clients.map((client) => (
            <li className="trust__item" key={client}>
              {client}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
