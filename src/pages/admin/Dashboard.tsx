import { useEffect, useState } from 'react'
import AdminShell from './AdminShell'
import { articles, featuredArticle } from '../../content/articles'
import { categories } from '../../content/site'
import { getConnection } from '../../lib/github'
import { latestDeploy, type DeployRun } from '../../lib/github'
import { downloadPostsFile } from '../../lib/publish'
import { listDrafts } from '../../lib/draft'
import { Link } from '../../lib/router'

function deployLabel(run: DeployRun | null): { text: string; cls: string } {
  if (!run) return { text: 'Not available', cls: 'is-dim' }
  if (run.status === 'in_progress' || run.status === 'queued') return { text: 'Deploying…', cls: 'is-live' }
  if (run.conclusion === 'success') return { text: 'Live ✓', cls: 'is-ok' }
  if (run.conclusion) return { text: `Failed (${run.conclusion})`, cls: 'is-bad' }
  return { text: run.status, cls: 'is-dim' }
}

/**
 * Editorial Desk dashboard — the state of the journal at a glance.
 */
export default function Dashboard() {
  const conn = getConnection()
  const drafts = listDrafts()
  const featured = featuredArticle()
  const [deploy, setDeploy] = useState<DeployRun | null | 'loading'>('loading')

  useEffect(() => {
    let alive = true
    latestDeploy()
      .then((r) => {
        if (alive) setDeploy(r)
      })
      .catch(() => {
        if (alive) setDeploy(null)
      })
    return () => {
      alive = false
    }
  }, [])

  const deployInfo = deploy === 'loading' ? { text: 'Checking…', cls: 'is-dim' } : deployLabel(deploy)
  const totalWords = articles.reduce((n, a) => {
    const words = a.body
      .map((b) => ('text' in b ? b.text : b.alt))
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length
    return n + words
  }, 0)

  return (
    <AdminShell active="dashboard">
      <div className="desk__head">
        <div>
          <p className="desk__eyebrow">ATHENA · Est. MMXXVI</p>
          <h1 className="desk__title">Editorial Desk</h1>
          <p className="desk__sub">Write, preview, and publish stories through a pull request.</p>
        </div>
        <Link to="/admin/new" className="btn btn--gold">
          New story <span className="btn__arrow">+</span>
        </Link>
      </div>

      <div className="desk__stats">
        <div className="desk-stat">
          <span className="desk-stat__num">{String(articles.length).padStart(2, '0')}</span>
          <span className="desk-stat__label">Stories</span>
        </div>
        <div className="desk-stat">
          <span className="desk-stat__num">{String(categories.length).padStart(2, '0')}</span>
          <span className="desk-stat__label">Topics</span>
        </div>
        <div className="desk-stat">
          <span className="desk-stat__num">{Math.round(totalWords / 1000)}k</span>
          <span className="desk-stat__label">Words published</span>
        </div>
        <div className="desk-stat">
          <span className="desk-stat__num">{String(drafts.length).padStart(2, '0')}</span>
          <span className="desk-stat__label">Local drafts</span>
        </div>
      </div>

      <div className="desk__grid">
        <section className="desk-card desk-card--wide">
          <div className="desk-card__head">
            <h2 className="desk-card__title">Recent stories</h2>
            <Link to="/admin/posts" className="desk-card__link">
              Manage all →
            </Link>
          </div>
          <ul className="desk-list">
            {articles.slice(0, 5).map((a) => (
              <li key={a.slug} className="desk-list__row">
                <div className="desk-list__main">
                  <Link to={`/admin/edit/${a.slug}`} className="desk-list__title">
                    {a.title}
                  </Link>
                  <span className="desk-list__meta">
                    {a.category} · {a.displayDate} · {a.readingTime}
                  </span>
                </div>
                {a.slug === featured.slug ? <span className="desk-pill desk-pill--gold">Featured</span> : null}
                <Link to={`/admin/edit/${a.slug}`} className="btn btn--ghost desk-list__action">
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="desk-side">
          <section className="desk-card">
            <h2 className="desk-card__title">GitHub</h2>
            {conn ? (
              <>
                <p className="desk-card__line">
                  <span className="desk-dot is-ok" />
                  {conn.owner}/{conn.repo} · {conn.branch}
                </p>
                <p className="desk-card__dim">Token stored in this browser only.</p>
                <Link to="/admin/settings" className="btn btn--ghost desk-card__btn">
                  Settings
                </Link>
              </>
            ) : (
              <>
                <p className="desk-card__line">
                  <span className="desk-dot is-bad" />
                  Not connected — publishing is disabled
                </p>
                <p className="desk-card__dim">Connect a GitHub token to publish from here.</p>
                <Link to="/admin/settings" className="btn btn--gold desk-card__btn">
                  Connect GitHub <span className="btn__arrow">→</span>
                </Link>
              </>
            )}
          </section>

          <section className="desk-card">
            <h2 className="desk-card__title">Deploy</h2>
            <p className="desk-card__line">
              <span className={`desk-dot ${deployInfo.cls}`} />
              <span className={deployInfo.cls}>{deployInfo.text}</span>
            </p>
            {deploy && deploy !== 'loading' && deploy.html_url ? (
              <a className="desk-card__link" href={deploy.html_url} target="_blank" rel="noreferrer">
                View workflow run ↗
              </a>
            ) : (
              <p className="desk-card__dim">Latest GitHub Actions deploy status.</p>
            )}
          </section>

          <section className="desk-card">
            <h2 className="desk-card__title">Quick actions</h2>
            <div className="desk-card__actions">
              <Link to="/admin/new" className="btn btn--gold">
                Write a story <span className="btn__arrow">+</span>
              </Link>
              <button type="button" className="btn btn--ghost" onClick={() => downloadPostsFile(articles)}>
                Export posts.json ↓
              </button>
            </div>
            {drafts.length > 0 ? (
              <ul className="desk-drafts">
                {drafts.slice(0, 4).map((d) => (
                  <li key={d.slug}>
                    <Link to={`/admin/edit/${d.slug}`} className="desk-drafts__link">
                      ↗ {d.title || d.slug || 'Untitled draft'}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </aside>
      </div>
    </AdminShell>
  )
}
