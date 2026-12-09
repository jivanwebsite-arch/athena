import { useEffect, useRef } from 'react'
import { gsap, isCoarsePointer } from '../lib/gsap'

/**
 * Custom cursor — gold dot + ring, desktop pointers only.
 * Labels come from the hovered element's data-cursor attribute
 * (e.g. data-cursor="READ"). Magnetic pull on [data-magnetic] via
 * delegation so it keeps working across route changes.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isCoarsePointer()) return
    const dot = dotRef.current
    const ring = ringRef.current
    const preview = previewRef.current
    const previewImg = preview?.querySelector('img') ?? null
    if (!dot || !ring) return

    document.documentElement.classList.add('has-cursor')

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3' })

    let magnet: HTMLElement | null = null
    const magnetMoves = new Map<HTMLElement, { x: (v: number) => void; y: (v: number) => void }>()
    let previewSrc = ''
    const pvX = preview ? gsap.quickTo(preview, 'x', { duration: 0.5, ease: 'power3' }) : null
    const pvY = preview ? gsap.quickTo(preview, 'y', { duration: 0.5, ease: 'power3' }) : null

    const releaseMagnet = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' })
      magnet = null
    }

    const onMove = (e: MouseEvent) => {
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)

      const target = e.target as HTMLElement | null
      const labeled = target?.closest<HTMLElement>('[data-cursor]')
      const interactive = target?.closest<HTMLElement>('a, button, [role="button"]')
      const pull = target?.closest<HTMLElement>('[data-magnetic]')
      const withPreview = target?.closest<HTMLElement>('[data-preview]')

      /* floating image preview on category rows */
      if (preview && previewImg && pvX && pvY) {
        if (withPreview) {
          const src = withPreview.dataset.preview
          if (src && src !== previewSrc) {
            previewSrc = src
            previewImg.src = src
          }
          preview.classList.add('is-on')
          const w = 296
          const h = 222
          pvX(Math.min(e.clientX + 30, window.innerWidth - w - 14))
          pvY(Math.min(Math.max(e.clientY - h / 2, 14), window.innerHeight - h - 14))
        } else {
          preview.classList.remove('is-on')
        }
      }

      if (labeled) {
        ring.classList.add('is-label')
        ring.classList.remove('is-link')
        if (labelRef.current) labelRef.current.textContent = labeled.dataset.cursor ?? ''
      } else {
        ring.classList.remove('is-label')
        if (labelRef.current) labelRef.current.textContent = ''
        ring.classList.toggle('is-link', Boolean(interactive))
      }

      if (pull !== magnet) {
        releaseMagnet()
        magnet = pull ?? null
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect()
        const mx = e.clientX - (r.left + r.width / 2)
        const my = e.clientY - (r.top + r.height / 2)
        /* strength is tunable per element: data-magnetic="0.07" for cards */
        const raw = Number.parseFloat(magnet.dataset.magnetic || '')
        const strength = Number.isFinite(raw) && raw > 0 ? raw : 0.28
        /* one persistent quickTo per element — no tween stacking on mousemove */
        let move = magnetMoves.get(magnet)
        if (!move) {
          move = {
            x: gsap.quickTo(magnet, 'x', { duration: 0.4, ease: 'power3.out' }),
            y: gsap.quickTo(magnet, 'y', { duration: 0.4, ease: 'power3.out' }),
          }
          magnetMoves.set(magnet, move)
        }
        move.x(mx * strength)
        move.y(my * strength)
      }
    }

    const onLeave = () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.25 })
      releaseMagnet()
    }
    const onEnter = () => {
      gsap.to([dot, ring], { opacity: 1, duration: 0.25 })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
      releaseMagnet()
      preview?.classList.remove('is-on')
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div className="cursor" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true">
        <span className="cursor-ring__label" ref={labelRef} />
      </div>
      <div className="cursor-preview" ref={previewRef} aria-hidden="true">
        <img alt="" />
      </div>
    </>
  )
}
