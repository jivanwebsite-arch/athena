import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { askane } from '../content/askane'

/** Retours illimités + satisfaction (compteur) + équipe. */
export default function Team() {
  const rootRef = useRef<HTMLElement>(null)
  const { team } = askane

  useGSAP(
    () => {
      const el = rootRef.current?.querySelector<HTMLElement>('.team__stat-value')
      if (!el) return

      if (prefersReducedMotion()) {
        el.textContent = `${team.satisfactionValue} %`
        return
      }

      const counter = { v: 0 }
      gsap.to(counter, {
        v: team.satisfactionValue,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 70%', once: true },
        onUpdate: () => {
          el.textContent = `${Math.round(counter.v)} %`
        },
      })
    },
    { scope: rootRef },
  )

  return (
    <section className="section team" aria-labelledby="team-title">
      <div className="team__inner">
        <div className="reveal">
          <h2 className="team__revisions-title" id="team-title">
            {team.revisionsTitle}
          </h2>
          <p className="team__revisions-sub">{team.revisionsSub}</p>
          <div className="team__stat">
            <span className="team__stat-value" aria-hidden="true">
              0 %
            </span>
            <span className="team__stat-label">{team.satisfactionLabel}</span>
          </div>
        </div>

        <div className="reveal">
          <img className="team__word" src={team.teamWord} alt="En équipe" loading="lazy" />
          <figure className="team__photo">
            <img src={team.photo} alt={team.photoAlt} loading="lazy" decoding="async" />
          </figure>
          <div className="team__members">
            {team.members.map((m) => (
              <article className="member" key={m.name}>
                <h3 className="member__name">{m.name}</h3>
                <p className="member__role">
                  {m.role1}
                  <span className="br">{m.role2}</span>
                </p>
                <p className="member__bio">{m.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
