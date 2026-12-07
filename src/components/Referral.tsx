import { askane, icons } from '../content/askane'

export default function Referral() {
  const { referral } = askane
  return (
    <section className="section referral" id="parrainage" aria-labelledby="referral-title">
      <div className="referral__inner reveal">
        <div>
          <h2 className="referral__title" id="referral-title">
            {referral.title1}
            <span className="grad-text">{referral.title2}</span>
          </h2>
          <p className="referral__sub">{referral.sub}</p>
        </div>
        <a
          className="btn btn--on-dark referral__cta"
          href={`mailto:${'hello@askane.agency'}?subject=${encodeURIComponent(
            'Je souhaite présenter un client',
          )}`}
        >
          <span>{referral.cta}</span>
          <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
