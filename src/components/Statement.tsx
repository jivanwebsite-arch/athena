import { askane } from '../content/askane'

export default function Statement() {
  const [a, b, c] = askane.statement.parts
  return (
    <section className="section statement" aria-label="Philosophie">
      <p className="statement__text reveal">
        {a}
        <span className="muted">{b}</span>
        {c}
      </p>
    </section>
  )
}
