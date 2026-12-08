import { useEffect, useMemo, useRef, useState } from 'react'
import AdminShell from './AdminShell'
import BlockEditor from './BlockEditor'
import PublishDialog from './PublishDialog'
import ArticleBody from '../../components/ArticleBody'
import { articles } from '../../content/articles'
import { categories } from '../../content/site'
import { getConnection } from '../../lib/github'
import { clearDraft, loadDraft, saveDraft } from '../../lib/draft'
import {
  commitImages,
  commitPostsAndOpenPr,
  downloadPostsFile,
  openPublishBranch,
} from '../../lib/publish'
import {
  articleToForm,
  emptyForm,
  errorList,
  estimateReadingTime,
  formToArticle,
  slugify,
  swapPaths,
  todayIso,
  validateForm,
  type EditorForm,
  type FieldErrors,
} from '../../lib/editorial'
import { Link } from '../../lib/router'

interface Props {
  mode: 'new' | 'edit'
  slug?: string
}

interface StoredEditorDraft {
  form: EditorForm
  updatedAt?: number
}

const emptyErrs: FieldErrors = {}

/**
 * The writing surface: metadata rail + block editor + live preview.
 * Drafts autosave locally; publishing runs the branch → PR → merge pipeline.
 */
export default function Editor({ mode, slug }: Props) {
  const existing = mode === 'edit' && slug ? articles.find((a) => a.slug === slug) : undefined
  const [form, setForm] = useState<EditorForm>(() =>
    existing ? articleToForm(existing) : emptyForm(),
  )
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [errors, setErrors] = useState<FieldErrors>(emptyErrs)
  const [stamp, setStamp] = useState('')
  const [resume, setResume] = useState<StoredEditorDraft | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [publishNote, setPublishNote] = useState('')
  const fileMap = useRef(new Map<string, File>())
  const draftId = mode === 'edit' ? (slug ?? 'untitled') : 'untitled'
  const lastDraftKey = useRef(draftId)
  const objectUrls = useRef<string[]>([])

  /* Offer a stored local draft, if one exists for this story. */
  useEffect(() => {
    const stored = loadDraft<StoredEditorDraft>(draftId)
    if (stored && stored.form) setResume(stored)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Debounced local autosave (paused while the resume banner is up). */
  useEffect(() => {
    if (resume) return
    const key = form.slug.trim() || 'untitled'
    const t = window.setTimeout(() => {
      if (lastDraftKey.current !== key) {
        clearDraft(lastDraftKey.current === 'untitled' && mode === 'edit' ? slug ?? 'untitled' : lastDraftKey.current)
        lastDraftKey.current = key
      }
      saveDraft(key, { form, updatedAt: Date.now() })
      setStamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 700)
    return () => window.clearTimeout(t)
  }, [form, resume, mode, slug])

  useEffect(
    () => () => {
      objectUrls.current.forEach((u) => URL.revokeObjectURL(u))
    },
    [],
  )

  const patch = (p: Partial<EditorForm>) => setForm((f) => ({ ...f, ...p }))
  const patchTitle = (title: string) => {
    setForm((f) => ({
      ...f,
      title,
      slug: slugTouched ? f.slug : slugify(title),
    }))
  }

  const attachFile = (file: File): string => {
    const url = URL.createObjectURL(file)
    objectUrls.current.push(url)
    fileMap.current.set(url, file)
    return url
  }

  const words = useMemo(
    () => form.blocks.map((b) => ('text' in b ? b.text : '')).join(' ').split(/\s+/).filter(Boolean).length,
    [form.blocks],
  )

  if (mode === 'edit' && slug && !existing) {
    return (
      <AdminShell active="editor">
        <div className="desk-empty">
          <h1 className="desk__title">Story not found</h1>
          <p className="desk__sub">“{slug}” is not in posts.json (yet).</p>
          <div className="desk-form__actions">
            <Link to="/admin/posts" className="btn btn--gold">
              Back to stories <span className="btn__arrow">→</span>
            </Link>
            <Link to="/admin/new" className="btn btn--ghost">
              Write a new story
            </Link>
          </div>
        </div>
      </AdminShell>
    )
  }

  const errList = errorList(errors)

  const startPublish = () => {
    const found = validateForm(form, articles, mode === 'edit' ? slug : undefined)
    setErrors(found)
    if (errorList(found).length > 0) {
      setPublishNote('')
      return
    }
    if (!getConnection()) {
      setPublishNote('Not connected — connect GitHub in Settings first, or use Export posts.json.')
      return
    }
    setPublishNote('')
    setPublishing(true)
  }

  return (
    <AdminShell active="editor">
      <div className="desk__head desk__head--editor">
        <div>
          <p className="desk__eyebrow">
            {mode === 'edit' ? `Editing · /article/${form.slug || '…'}` : 'New story'}
          </p>
          <h1 className="desk__title desk__title--editor">
            {form.title || (mode === 'edit' ? existing?.title : 'Untitled story')}
          </h1>
          <p className="desk__sub">
            {stamp ? `Draft saved locally · ${stamp}` : 'Drafts autosave in this browser'}
          </p>
        </div>
        <div className="desk__editor-tabs" role="tablist" aria-label="Editor mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'write'}
            className={`desk__tabbtn${tab === 'write' ? ' is-active' : ''}`}
            onClick={() => setTab('write')}
          >
            Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            className={`desk__tabbtn${tab === 'preview' ? ' is-active' : ''}`}
            onClick={() => setTab('preview')}
          >
            Preview
          </button>
        </div>
      </div>

      {resume ? (
        <div className="desk-resume" role="status">
          <span>
            A local draft from{' '}
            {resume.updatedAt ? new Date(resume.updatedAt).toLocaleString() : 'earlier'} exists for
            this story.
          </span>
          <div className="desk-form__actions">
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => {
                setForm(resume.form)
                setResume(null)
              }}
            >
              Resume draft
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                clearDraft(draftId)
                setResume(null)
              }}
            >
              Discard it
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'preview' ? (
        <article className="desk-preview">
          <p className="desk-preview__meta">
            {categories.find((c) => c.slug === form.category)?.name ?? 'Topic'} ·{' '}
            {form.date} · {estimateReadingTime(form.blocks)}
            {form.featured ? ' · Featured' : ''}
          </p>
          <h1>{form.title || 'Untitled story'}</h1>
          <p className="desk-preview__excerpt">{form.excerpt}</p>
          {form.cover ? (
            <img className="desk-preview__cover" src={form.cover} alt={form.coverAlt} />
          ) : null}
          <ArticleBody blocks={form.blocks} />
        </article>
      ) : (
        <div className="desk-editor">
          <div className="desk-editor__main">
            <label className="desk-field desk-field--title">
              <span>Title</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => patchTitle(e.target.value)}
                placeholder="The Library at the End of Sleep"
                autoComplete="off"
              />
            </label>
            {errors.title ? <p className="desk-err">{errors.title}</p> : null}

            <label className="desk-field">
              <span>Slug (URL)</span>
              <div className="desk-slug">
                <span className="desk-slug__prefix">/article/</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    patch({ slug: slugify(e.target.value) })
                  }}
                  placeholder="the-library-at-the-end-of-sleep"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            </label>
            {errors.slug ? <p className="desk-err">{errors.slug}</p> : null}

            <BlockEditor blocks={form.blocks} onChange={(blocks) => patch({ blocks })} attachFile={attachFile} />
            {errors.blocks ? <p className="desk-err">{errors.blocks}</p> : null}
          </div>

          <aside className="desk-editor__side">
            <section className="desk-card">
              <h2 className="desk-card__title">Publish</h2>
              <div className="desk-card__actions">
                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={startPublish}
                  disabled={publishing}
                >
                  Publish via PR <span className="btn__arrow">→</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => downloadPostsFile(articles)}
                >
                  Export posts.json ↓
                </button>
              </div>
              {errList.length > 0 ? (
                <ul className="desk-errlist">
                  {errList.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              ) : null}
              {publishNote ? <p className="desk-err">{publishNote}</p> : null}
              {!getConnection() ? (
                <p className="desk-card__dim">
                  Publishing needs a GitHub connection —{' '}
                  <Link to="/admin/settings" className="desk-inline">
                    open Settings
                  </Link>
                  . (Export works without one.)
                </p>
              ) : null}
            </section>

            <section className="desk-card">
              <h2 className="desk-card__title">Details</h2>
              <label className="desk-field">
                <span>Topic</span>
                <select value={form.category} onChange={(e) => patch({ category: e.target.value })}>
                  <option value="">Choose…</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              {errors.category ? <p className="desk-err">{errors.category}</p> : null}

              <label className="desk-field">
                <span>Stream</span>
                <select
                  value={form.stream}
                  onChange={(e) => patch({ stream: e.target.value === 'ancient' ? 'ancient' : 'modern' })}
                >
                  <option value="ancient">Ancient Wisdom — classical &amp; mythological</option>
                  <option value="modern">Modern Perspectives — contemporary</option>
                </select>
              </label>

              <label className="desk-field">
                <span>Publish date</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => patch({ date: e.target.value || todayIso() })}
                />
              </label>

              <label className="desk-field">
                <span>Tags (comma separated)</span>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => patch({ tags: e.target.value })}
                  placeholder="attention, night, reading"
                />
              </label>

              <label className="desk-field">
                <span>Excerpt (one sentence)</span>
                <textarea
                  rows={3}
                  value={form.excerpt}
                  onChange={(e) => patch({ excerpt: e.target.value })}
                  placeholder="Shown on cards and the home page."
                />
              </label>
              {errors.excerpt ? <p className="desk-err">{errors.excerpt}</p> : null}

              <label className="desk-check">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => patch({ featured: e.target.checked })}
                />
                <span>Feature on the home page (replaces the current featured story)</span>
              </label>
            </section>

            <section className="desk-card">
              <h2 className="desk-card__title">Cover</h2>
              <label className="desk-field">
                <span>Image file</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) patch({ cover: attachFile(file) })
                    e.target.value = ''
                  }}
                />
              </label>
              <label className="desk-field">
                <span>…or existing path</span>
                <input
                  type="text"
                  value={form.cover.startsWith('blob:') ? '' : form.cover}
                  onChange={(e) => patch({ cover: e.target.value })}
                  placeholder="img/athena/cover-ideas.jpg"
                  spellCheck={false}
                />
              </label>
              {errors.cover ? <p className="desk-err">{errors.cover}</p> : null}
              {form.cover ? (
                <div className="desk-cover">
                  <img src={form.cover} alt={form.coverAlt || 'cover preview'} />
                  <button type="button" className="btn" onClick={() => patch({ cover: '' })}>
                    Remove
                  </button>
                </div>
              ) : null}
              <label className="desk-field">
                <span>Cover alt text</span>
                <input
                  type="text"
                  value={form.coverAlt}
                  onChange={(e) => patch({ coverAlt: e.target.value })}
                  placeholder="Describe the cover for screen readers"
                />
              </label>
            </section>

            <section className="desk-card desk-card--stats">
              <p>
                <strong>{words}</strong> words ·{' '}
                <strong>{estimateReadingTime(form.blocks)}</strong>
              </p>
              <p className="desk-card__dim">
                {form.blocks.length} block{form.blocks.length === 1 ? '' : 's'} · reading time is
                automatic
              </p>
            </section>
          </aside>
        </div>
      )}

      {publishing ? (
        <PublishDialog
          title={`${mode === 'edit' ? 'Update' : 'Publish'} “${form.title.trim()}”`}
          run={async (note) => {
            const handle = await openPublishBranch(`story-${form.slug.trim()}`)
            note(`branch ${handle.branch}`)
            const files = [...fileMap.current.entries()].map(([key, file]) => ({ key, file }))
            let map = new Map<string, string>()
            if (files.length > 0) {
              map = await commitImages(handle, files, note)
            }
            const article = swapPaths(formToArticle(form), map)
            const res = await commitPostsAndOpenPr(handle, [article], {
              title: `desk: ${article.title}`,
              prBody: [
                `Story published via the Editorial Desk.`,
                '',
                `- **${article.title}** — \`/article/${article.slug}\``,
                `- topic: ${article.category} · ${article.readingTime}`,
                `- blocks: ${article.body.length}`,
                '',
                `_Merged by the editorial desk; GitHub Actions deploys to Pages._`,
              ].join('\n'),
              applyOnLatest: (latest) => {
                const i = latest.findIndex((a) => a.slug === article.slug)
                let next = i >= 0 ? latest.map((a, idx) => (idx === i ? article : a)) : [article, ...latest]
                if (article.featured) {
                  next = next.map((a) => (a.slug === article.slug ? a : { ...a, featured: false }))
                }
                return next
              },
            })
            note('posts.json committed')
            clearDraft(lastDraftKey.current)
            setStamp('')
            return res
          }}
          onClose={() => setPublishing(false)}
        />
      ) : null}
    </AdminShell>
  )
}
