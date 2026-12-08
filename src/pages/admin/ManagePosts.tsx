import { useState } from 'react'
import AdminShell from './AdminShell'
import PublishDialog from './PublishDialog'
import { articles } from '../../content/articles'
import { categories } from '../../content/site'
import { listDrafts } from '../../lib/draft'
import { openPublishBranch, commitPostsAndOpenPr } from '../../lib/publish'
import { Link } from '../../lib/router'
import type { Article } from '../../content/articles'

/**
 * Story management — list, edit, delete. Every change ships through the
 * same branch → PR → merge pipeline as a new story.
 */
export default function ManagePosts() {
  const [pendingDelete, setPendingDelete] = useState<Article | null>(null)
  const [deleting, setDeleting] = useState(false)
  const drafts = listDrafts()
  const hasDraft = (slug: string) => drafts.some((d) => d.slug === slug)

  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug

  return (
    <AdminShell active="posts">
      <div className="desk__head">
        <div>
          <p className="desk__eyebrow">Library</p>
          <h1 className="desk__title">Stories</h1>
          <p className="desk__sub">
            {articles.length} published · {drafts.length} local draft{drafts.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link to="/admin/new" className="btn btn--gold">
          New story <span className="btn__arrow">+</span>
        </Link>
      </div>

      <section className="desk-card desk-card--wide">
        <table className="desk-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Topic</th>
              <th>Date</th>
              <th>Length</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.slug} className={pendingDelete?.slug === a.slug ? 'is-removing' : ''}>
                <td>
                  <Link to={`/admin/edit/${a.slug}`} className="desk-table__title">
                    {a.title}
                  </Link>
                  <span className="desk-table__slug">/article/{a.slug}</span>
                  {hasDraft(a.slug) ? <span className="desk-pill">local draft</span> : null}
                  {a.featured ? <span className="desk-pill desk-pill--gold">featured</span> : null}
                </td>
                <td>{categoryName(a.category)}</td>
                <td>{a.displayDate}</td>
                <td>{a.readingTime}</td>
                <td className="desk-table__actions">
                  <Link to={`/admin/edit/${a.slug}`} className="btn btn--ghost">
                    Edit
                  </Link>
                  {pendingDelete?.slug === a.slug ? (
                    <span className="desk-confirm">
                      <button
                        type="button"
                        className="btn btn--crimson"
                        onClick={() => setDeleting(true)}
                      >
                        Yes, remove
                      </button>
                      <button type="button" className="btn" onClick={() => setPendingDelete(null)}>
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn desk-rowbtn"
                      onClick={() => setPendingDelete(a)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {deleting && pendingDelete ? (
        <PublishDialog
          title={`Remove “${pendingDelete.title}”`}
          run={async (note) => {
            const handle = await openPublishBranch(`remove-${pendingDelete.slug}`)
            note(`branch ${handle.branch}`)
            const slug = pendingDelete.slug
            const res = await commitPostsAndOpenPr(
              handle,
              articles.filter((a) => a.slug !== slug),
              {
                title: `desk: remove ${slug}`,
                prBody: `Removes \`${slug}\` from posts.json via the Editorial Desk.`,
                applyOnLatest: (latest) => latest.filter((a) => a.slug !== slug),
              },
            )
            note('posts.json committed')
            return res
          }}
          onClose={() => {
            setDeleting(false)
            setPendingDelete(null)
          }}
        />
      ) : null}
    </AdminShell>
  )
}
