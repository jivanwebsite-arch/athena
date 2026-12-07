import { useMemo, useRef, useState } from 'react'
import { askane, icons } from '../content/askane'
import { scrollToTarget } from '../lib/lenis'

interface Props {
  brief: string[]
  onToggle: (id: string) => void
}

type Status = 'idle' | 'ok' | 'err'

const MONTHS_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
]
const WEEKDAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

/** Contact : réservation (simulation front) + formulaire validé. */
export default function Contact({ brief, onToggle }: Props) {
  const { contact } = askane

  /* ----- Calendrier ----- */
  const today = useMemo(() => new Date(), [])
  const [monthOffset, setMonthOffset] = useState(0)
  // Référence : jour 8 sélectionné + créneau 11:00 au premier affichage.
  const [selectedDay, setSelectedDay] = useState<number | null>(() => {
    const now = new Date()
    const day8 = new Date(now.getFullYear(), now.getMonth(), 8)
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return day8 >= todayStart ? 8 : null
  })
  const [slot, setSlot] = useState<string | null>('11:00')
  const [confirmed, setConfirmed] = useState(false)

  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7 //0 = lundi

  const isPast = (day: number) => {
    const d = new Date(year, month, day)
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    return d < t
  }

  const dayLabel = useMemo(() => {
    if (selectedDay === null) return null
    const d = new Date(year, month, selectedDay)
    return `${WEEKDAYS_FR[d.getDay()]} ${selectedDay} ${MONTHS_FR[month]}`
  }, [selectedDay, year, month])

  const selectedServices = askane.services.items.filter((s) => brief.includes(s.id))

  const resetBooking = () => {
    setSelectedDay(null)
    setSlot(null)
    setConfirmed(false)
  }

  /* ----- Formulaire ----- */
  const [values, setValues] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const formRef = useRef<HTMLFormElement>(null)

  const setField = (key: keyof typeof values) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
    if (status !== 'idle') setStatus('idle')
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!values.name.trim()) next.name = 'Ce champ est requis.'
    if (!values.email.trim()) next.email = 'Ce champ est requis.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = 'Adresse e-mail invalide.'
    if (!values.message.trim()) next.message = 'Ce champ est requis.'
    return next
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setStatus('err')
      return
    }
    // Simulation front — aucun envoi réseau (documenté dans l'interface).
    setStatus('ok')
    formRef.current?.reset()
    setValues({ name: '', email: '', company: '', phone: '', message: '' })
  }

  const f = contact.form

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="contact__head reveal">
        <h2 className="contact__title" id="contact-title">
          {contact.title1}
          <span className="line2">{contact.title2}</span>
        </h2>
        <p className="contact__sub">{contact.sub}</p>
      </div>

      <div className="contact__quick reveal" aria-label="Ajouter un service au brief">
        {askane.services.items.map((s) => {
          const on = brief.includes(s.id)
          return (
            <button
              key={s.id}
              type="button"
              className={`quick-item${on ? ' is-selected' : ''}`}
              aria-pressed={on}
              onClick={() => onToggle(s.id)}
            >
              <span className="quick-item__cat">{s.category}</span>
              <span className="quick-item__name">{s.title}</span>
              <span className="quick-item__meta">
                <span className="quick-item__from">à partir de</span>
                <span className="quick-item__price">
                  {s.price}
                  {s.priceSuffix}
                </span>
                <span className="quick-item__time">{s.time}</span>
              </span>
              <span className="quick-item__plus" aria-hidden="true">
                <img src={icons.plus} alt="" />
              </span>
            </button>
          )
        })}
      </div>

      <div className="contact__grid">
        {/* ---------- Réservation ---------- */}
        <div className="booking reveal">
          <div className="booking__head">
            <h3 className="booking__title">{contact.booking.title}</h3>
            <button
              type="button"
              className="btn btn--light"
              style={{ padding: '0.65rem 1.15rem' }}
              onClick={() => scrollToTarget('#offres')}
            >
              <span>Composer mon brief</span>
              <img className="btn__icon" src={icons.arrowDark} alt="" aria-hidden="true" />
            </button>
          </div>

          <div className="booking__month">
            <button
              type="button"
              className="booking__nav-btn booking__nav-btn--prev"
              aria-label="Mois précédent"
              disabled={monthOffset <= 0}
              onClick={() => {
                setMonthOffset((m) => Math.max(0, m - 1))
                resetBooking()
              }}
            >
              <img src={icons.arrowDark} alt="" aria-hidden="true" />
            </button>
            <span className="booking__month-label">
              {MONTHS_FR[month].charAt(0).toUpperCase() + MONTHS_FR[month].slice(1)} {year}
            </span>
            <button
              type="button"
              className="booking__nav-btn"
              aria-label="Mois suivant"
              disabled={monthOffset >= 3}
              onClick={() => {
                setMonthOffset((m) => Math.min(3, m + 1))
                resetBooking()
              }}
            >
              <img src={icons.arrowDark} alt="" aria-hidden="true" />
            </button>
          </div>

          <div className="booking__cal" role="grid" aria-label="Choisir une date">
            {contact.booking.daysHeader.map((d, i) => (
              <span className="booking__dow" key={`${d}-${i}`} aria-hidden="true">
                {d}
              </span>
            ))}
            {Array.from({ length: firstDow }).map((_, i) => (
              <span key={`empty-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const disabled = isPast(day)
              return (
                <button
                  key={day}
                  type="button"
                  className={`booking__day${selectedDay === day ? ' is-selected' : ''}`}
                  disabled={disabled}
                  aria-pressed={selectedDay === day}
                  aria-label={`${day} ${MONTHS_FR[month]}`}
                  onClick={() => {
                    setSelectedDay(day)
                    setSlot(null)
                    setConfirmed(false)
                  }}
                >
                  {day}
                </button>
              )
            })}
          </div>

          {selectedDay !== null && (
            <>
              <p className="booking__slots-title" aria-live="polite">
                {dayLabel}
              </p>
              <div className="booking__slots">
                {contact.booking.slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`booking__slot${slot === s ? ' is-selected' : ''}`}
                    aria-pressed={slot === s}
                    onClick={() => {
                      setSlot(s)
                      setConfirmed(false)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          <p className="booking__note">{contact.booking.note}</p>
          <p className="booking__sim">{contact.booking.simulationNote}</p>

          {selectedDay !== null && slot && !confirmed && (
            <div className="booking__confirm">
              <button
                type="button"
                className="btn btn--light"
                onClick={() => setConfirmed(true)}
              >
                <span>
                  {contact.booking.confirm} {slot}
                </span>
                <img className="btn__icon" src={icons.arrowDark} alt="" aria-hidden="true" />
              </button>
            </div>
          )}

          {confirmed && (
            <div className="booking__summary" role="status">
              <p className="booking__summary-title">
                Réservation simulée — {dayLabel} à {slot}
              </p>
              <p className="booking__summary-line">
                Appel découverte · 15 min avec l’équipe Askane.
              </p>
              {selectedServices.length > 0 && (
                <p className="booking__summary-services">
                  Brief : {selectedServices.map((s) => s.title).join(', ')}
                </p>
              )}
              <p className="booking__summary-services">{contact.booking.simulationNote}</p>
            </div>
          )}
        </div>

        {/* ---------- Formulaire ---------- */}
        <form className="cform reveal" ref={formRef} onSubmit={onSubmit} noValidate>
          <div className="cform__grid">
            <label className="cform__field">
              <span className="label">{f.fields.name} *</span>
              <input
                className={`cform__input${errors.name ? ' is-invalid' : ''}`}
                name="name"
                autoComplete="name"
                placeholder="Camille Dupont"
                value={values.name}
                onChange={setField('name')}
                aria-invalid={Boolean(errors.name)}
              />
              <span className="cform__error">{errors.name}</span>
            </label>

            <label className="cform__field">
              <span className="label">{f.fields.email} *</span>
              <input
                className={`cform__input${errors.email ? ' is-invalid' : ''}`}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="camille@studio.fr"
                value={values.email}
                onChange={setField('email')}
                aria-invalid={Boolean(errors.email)}
              />
              <span className="cform__error">{errors.email}</span>
            </label>

            <label className="cform__field">
              <span className="label">{f.fields.company}</span>
              <input
                className="cform__input"
                name="company"
                autoComplete="organization"
                placeholder="Studio, SAS…"
                value={values.company}
                onChange={setField('company')}
              />
              <span className="cform__error" />
            </label>

            <label className="cform__field">
              <span className="label">{f.fields.phone}</span>
              <input
                className="cform__input"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+33 6 00 00 00 00"
                value={values.phone}
                onChange={setField('phone')}
              />
              <span className="cform__error" />
            </label>

            <label className="cform__field cform__field--full">
              <span className="label">{f.fields.message} *</span>
              <textarea
                className={`cform__textarea${errors.message ? ' is-invalid' : ''}`}
                name="message"
                placeholder="Parlez-nous de votre projet…"
                value={values.message}
                onChange={setField('message')}
                aria-invalid={Boolean(errors.message)}
              />
              <span className="cform__error">{errors.message}</span>
            </label>
          </div>

          <p className="cform__legal">
            En envoyant votre message, vous acceptez les{' '}
            <a href={askane.legalUrl} target="_blank" rel="noopener noreferrer">
              mentions légales
            </a>
            . Nous ne conservons que les données saisies ci-dessus.
          </p>

          <div className="cform__actions">
            <button type="submit" className="btn btn--dark">
              <span>{f.submit}</span>
              <img className="btn__icon" src={icons.arrowWhite} alt="" aria-hidden="true" />
            </button>
            <span
              className={`cform__status${status === 'ok' ? ' cform__status--ok' : ''}${
                status === 'err' ? ' cform__status--err' : ''
              }`}
              role="status"
            >
              {status === 'ok' ? f.success : status === 'err' && !Object.keys(errors).length ? f.error : ''}
            </span>
          </div>
          {status === 'err' && Object.keys(errors).length > 0 && (
            <p className="cform__status cform__status--err" role="alert">
              Veuillez corriger les champs en rouge.
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
