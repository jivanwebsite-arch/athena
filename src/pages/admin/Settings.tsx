import { useState, type FormEvent } from 'react'
import AdminShell from './AdminShell'
import {
  clearConnection,
  getConnection,
  saveConnection,
  testConnection,
  type Connection,
} from '../../lib/github'

const DEFAULTS = { owner: 'jivanwebsite-arch', repo: 'athena', branch: 'main' }

/**
 * Settings — GitHub connection for publishing.
 * The token lives in this browser's localStorage and is sent only to
 * api.github.com. Nothing else ever sees it.
 */
export default function Settings() {
  const existing = getConnection()
  const [form, setForm] = useState<Connection>(
    existing ?? { ...DEFAULTS, token: '' },
  )
  const [showToken, setShowToken] = useState(false)
  const [status, setStatus] = useState<{ kind: 'ok' | 'bad' | 'busy'; text: string } | null>(null)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.owner || !form.repo || !form.token) {
      setStatus({ kind: 'bad', text: 'Owner, repository and token are all required.' })
      return
    }
    saveConnection({ ...form, branch: form.branch || 'main' })
    setStatus({ kind: 'busy', text: 'Testing connection…' })
    try {
      const who = await testConnection()
      setStatus({
        kind: 'ok',
        text: `Connected as ${who.login} → ${who.repo} @ ${who.branch} ✓`,
      })
    } catch (err) {
      setStatus({
        kind: 'bad',
        text: err instanceof Error ? err.message : 'Connection test failed.',
      })
    }
  }

  const test = async () => {
    setStatus({ kind: 'busy', text: 'Testing connection…' })
    try {
      const who = await testConnection()
      setStatus({ kind: 'ok', text: `Connected as ${who.login} → ${who.repo} @ ${who.branch} ✓` })
    } catch (err) {
      setStatus({ kind: 'bad', text: err instanceof Error ? err.message : 'Connection test failed.' })
    }
  }

  return (
    <AdminShell active="settings">
      <div className="desk__head">
        <div>
          <p className="desk__eyebrow">Configuration</p>
          <h1 className="desk__title">Settings</h1>
          <p className="desk__sub">Connect the desk to your repository so publishing works.</p>
        </div>
      </div>

      <div className="desk__grid desk__grid--settings">
        <section className="desk-card desk-card--wide">
          <h2 className="desk-card__title">GitHub connection</h2>
          <form className="desk-form" onSubmit={save}>
            <div className="desk-form__row">
              <label className="desk-field">
                <span>Owner</span>
                <input
                  type="text"
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                  placeholder="jivanwebsite-arch"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
              <label className="desk-field">
                <span>Repository</span>
                <input
                  type="text"
                  value={form.repo}
                  onChange={(e) => setForm({ ...form, repo: e.target.value })}
                  placeholder="athena"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
              <label className="desk-field">
                <span>Branch</span>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  placeholder="main"
                  autoComplete="off"
                  spellCheck={false}
                />
              </label>
            </div>

            <label className="desk-field">
              <span>
                Personal access token{' '}
                <button
                  type="button"
                  className="desk-linkbtn"
                  onClick={() => setShowToken((s) => !s)}
                >
                  {showToken ? 'hide' : 'show'}
                </button>
              </span>
              <input
                type={showToken ? 'text' : 'password'}
                value={form.token}
                onChange={(e) => setForm({ ...form, token: e.target.value })}
                placeholder="github_pat_…"
                autoComplete="off"
                spellCheck={false}
              />
            </label>

            <div className="desk-form__actions">
              <button type="submit" className="btn btn--gold">
                Save &amp; test <span className="btn__arrow">→</span>
              </button>
              <button type="button" className="btn btn--ghost" onClick={test}>
                Test connection
              </button>
              {existing ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    clearConnection()
                    setForm({ ...DEFAULTS, token: '' })
                    setStatus({ kind: 'ok', text: 'Disconnected — token removed from this browser.' })
                  }}
                >
                  Disconnect
                </button>
              ) : null}
            </div>

            {status ? (
              <p
                className={`desk-form__status is-${status.kind === 'busy' ? 'dim' : status.kind}`}
                role="status"
              >
                {status.text}
              </p>
            ) : null}
          </form>
        </section>

        <aside className="desk-side">
          <section className="desk-card">
            <h2 className="desk-card__title">Create a token</h2>
            <ol className="desk-steps">
              <li>
                Open{' '}
                <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                  github.com/settings/personal-access-tokens/new ↗
                </a>
              </li>
              <li>Repository access → <strong>Only select repositories</strong> → this repository.</li>
              <li>
                Permissions → <strong>Contents: Read and write</strong>,{' '}
                <strong>Pull requests: Read and write</strong>, <strong>Actions: Read</strong>.
              </li>
              <li>Set an expiry, generate, and paste it on the left.</li>
            </ol>
          </section>

          <section className="desk-card">
            <h2 className="desk-card__title">Where it is stored</h2>
            <p className="desk-card__dim">
              The token stays in this browser's <code>localStorage</code> and is sent only to{' '}
              <code>api.github.com</code>. It is never part of the site bundle, never logged, and
              can be removed with <strong>Disconnect</strong> at any time.
            </p>
          </section>
        </aside>
      </div>
    </AdminShell>
  )
}
