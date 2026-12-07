import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion, isCoarsePointer } from '../lib/gsap'

type CursorState = 'default' | 'link' | 'view' | 'lens'

/**
 * Context-aware custom cursor — a champagne dot with a trailing ring that
 * expands and labels itself ("View") over interactive surfaces.
 * Disabled on touch devices and for reduced-motion users.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const stateRef = useRef<CursorState>('default')

  useEffect(() => {
    setEnabled(!prefersReducedMotion() && !isCoarsePointer())
  }, [])

  useEffect(() => {
    if (!enabled) return

    const dot = dotRef.current
    const ring = ringRef.current
    const wrap = wrapRef.current
    if (!dot || !ring || !wrap) return

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' })
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' })

    let shown = false

    const onMove = (e: MouseEvent) => {
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
      if (!shown) {
        shown = true
        wrap.classList.add('is-active')
      }
    }

    const setState = (next: CursorState) => {
      if (stateRef.current === next) return
      stateRef.current = next
      wrap.dataset.state = next

      const scale = next === 'view' ? 2.3 : next === 'link' ? 1.55 : next === 'lens' ? 0 : 1
      gsap.to(ring, { scale, duration: 0.45, ease: 'power3.out' })
      gsap.to(dot, {
        scale: next === 'default' ? 1 : next === 'lens' ? 1.7 : 0.55,
        duration: 0.45,
        ease: 'power3.out',
      })
      if (labelRef.current) {
        labelRef.current.textContent = next === 'view' ? 'View' : ''
      }
    }

    const onOver = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest?.('[data-cursor]')
      const value = target?.getAttribute('data-cursor')
      if (value === 'view' || value === 'link' || value === 'lens')
        setState(value)
      else if (
        (e.target as Element | null)?.closest?.('a, button, [role="button"]')
      )
        setState('link')
      else setState('default')
    }

    const onLeave = () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.3 })
    }
    const onEnter = () => {
      gsap.to([dot, ring], { opacity: 1, duration: 0.3 })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseover', onOver, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    document.documentElement.addEventListener('mouseenter', onEnter)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.removeEventListener('mouseenter', onEnter)
      gsap.killTweensOf([dot, ring])
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="cursor" ref={wrapRef} data-state="default" aria-hidden="true">
      <div className="cursor-dot" ref={dotRef} />
      <div className="cursor-ring" ref={ringRef}>
        <span className="cursor-ring__label" ref={labelRef} />
      </div>
    </div>
  )
}
