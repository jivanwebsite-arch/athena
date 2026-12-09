import { useEffect, useRef, useState } from 'react'
import { stopScroll, startScroll } from '../../lib/lenis'
import { mergePublishedPr } from '../../lib/publish'
import { trapFocus } from '../../lib/focusTrap'

type Phase = 'running' | 'pr' | 'merging' | 'merged' | 'error'

interface Props {
  title: string
  /** Performs branch → images → posts.json → PR. Receives a log note fn. */
  run: (note: (s: string) => void) => Promise<{ prNumber: number; prUrl: string }>
  onClose: () => void
  /** Called once after a successful merge (e.g. refresh guidance). */
  onMerged?: () => void
}

/**
 * The publish console: one run = branch → commit → pull request → merge.
 * Every step is logged; nothing is silent, nothing is broken.
 */
export default function PublishDialog({ title, run, onClose, onMerged }: Props) {
  const [phase, setPhase] = useState<Phase>('running')
  const [log, setLog] = useState<string[]>([`▶ ${title}`])
  const [pr, setPr] = useState<{ prNumber: number; prUrl: string } | null>(null)
  const [error, setError] = useState('')
  const started = useRef(false)
  const logRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const busyRef = useRef(false)

  const note = (s: string) => setLog((l) => [...l, `  ✓ ${s}`])

  useEffect(() => {
    stopScroll()
    return () => startScroll()
  }, [])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log])

  /* Dialog behavior: trap Tab, focus the panel, Escape closes (unless busy). */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const opener = document.activeElement as HTMLElement | null
    const release = trapFocus(root)
    const target = root.querySelector<HTMLElement>('button:not([disabled]), a[href]') ?? root
    if (target === root) root.tabIndex = -1
    target.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busyRef.current) closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      release()
      document.removeEventListener('keydown', onKey)
      opener?.focus()
    }
  }, [])

  useEffect(() => {
    if (started.current) return
    started.current = true
    run(note)
      .then((res) => {
        setPr(res)
        setLog((l) => [...l, `✓ pull request #${res.prNumber} opened`])
        setPhase('pr')
      })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : String(e)
        setError(msg)
        setLog((l) => [...l, `✗ ${msg}`])
        setPhase('error')
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const merge = async () => {
    if (!pr) return
    setPhase('merging')
    setLog((l) => [...l, '▶ merging pull request…'])
    try {
      await mergePublishedPr(pr.prNumber)
      setLog((l) => [...l, '✓ merged — GitHub Actions is deploying (~30s)'])
      setPhase('merged')
      onMerged?.()
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      setLog((l) => [...l, `✗ merge failed: ${msg}`])
      setPhase('error')
    }
  }

  const busy = phase === 'running' || phase === 'merging'
  busyRef.current = busy

  return (
    <div
      className="desk-dialog"
      role="dialog"
      aria-modal="true"
      aria-label="Publish story"
      ref={rootRef}
    >
      <div className="desk-dialog__panel">
        <p className="desk-dialog__eyebrow">Publish</p>
        <h2 className="desk-dialog__title">{title}</h2>

        <div className="desk-dialog__log" ref={logRef} aria-live="polite">
          {log.map((line, i) => (
            <p key={i} className={line.startsWith('  ✗') || line.startsWith('✗') ? 'is-error' : ''}>
              {line}
            </p>
          ))}
          {phase === 'running' ? <p className="is-dim">  …working</p> : null}
        </div>

        {phase === 'pr' || phase === 'merging' || phase === 'merged' ? (
          <div className="desk-dialog__actions">
            {phase === 'pr' ? (
              <button type="button" className="btn btn--gold" onClick={merge} disabled={busy}>
                Merge &amp; go live <span className="btn__arrow">→</span>
              </button>
            ) : null}
            {phase === 'merged' ? (
              <a className="btn btn--gold" href="https://jivanwebsite-arch.github.io/athena/" target="_blank" rel="noreferrer">
                View site <span className="btn__arrow">↗</span>
              </a>
            ) : null}
            <a className="btn btn--ghost" href={pr?.prUrl} target="_blank" rel="noreferrer">
              Open PR <span className="btn__arrow">↗</span>
            </a>
            <button type="button" className="btn" onClick={onClose} disabled={busy}>
              Close
            </button>
          </div>
        ) : null}

        {phase === 'error' ? (
          <div className="desk-dialog__actions">
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => {
                setPhase('running')
                setError('')
                setLog((l) => [...l, '▶ retrying…'])
                run(note)
                  .then((res) => {
                    setPr(res)
                    setLog((l) => [...l, `✓ pull request #${res.prNumber} opened`])
                    setPhase('pr')
                  })
                  .catch((e: unknown) => {
                    const msg = e instanceof Error ? e.message : String(e)
                    setError(msg)
                    setLog((l) => [...l, `✗ ${msg}`])
                    setPhase('error')
                  })
              }}
            >
              Try again <span className="btn__arrow">↻</span>
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Close
            </button>
          </div>
        ) : null}

        {phase === 'merged' ? (
          <p className="desk-dialog__hint">
            Merged into main. The deploy workflow is running — the story appears on the live site in
            about thirty seconds (hard-refresh if it was already open).
          </p>
        ) : null}

        {error && phase === 'error' ? <p className="desk-dialog__error">{error}</p> : null}
      </div>
    </div>
  )
}
