import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, isCoarsePointer } from '../lib/gsap'

interface Props {
  src: string
  alt: string
}

/**
 * Grayscale image with a circular colour lens that follows the cursor —
 * the Askane-style "lentille" effect. Desktop pointers only; touch and
 * reduced-motion users get the plain colour image.
 */
export default function LensImage({ src, alt }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || isCoarsePointer()) return

    const root = rootRef.current
    const lens = lensRef.current
    const inner = innerRef.current
    if (!root || !lens || !inner) return

    root.classList.add('lens-image--armed')

    const pos = { x: root.clientWidth / 2, y: root.clientHeight / 2 }
    let lensSize = 0

    const render = () => {
      const R = lensSize / 2
      const lx = pos.x - R
      const ly = pos.y - R
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`
      inner.style.transform = `translate3d(${-lx}px, ${-ly}px, 0)`
    }

    const syncSize = () => {
      lensSize = lens.offsetWidth || 180
      inner.style.width = `${root.clientWidth}px`
      inner.style.height = `${root.clientHeight}px`
      render()
    }
    syncSize()

    const ro = new ResizeObserver(syncSize)
    ro.observe(root)

    const xTo = gsap.quickTo(pos, 'x', {
      duration: 0.4,
      ease: 'power3',
      onUpdate: render,
    })
    const yTo = gsap.quickTo(pos, 'y', {
      duration: 0.4,
      ease: 'power3',
      onUpdate: render,
    })

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      xTo(e.clientX - rect.left)
      yTo(e.clientY - rect.top)
    }

    const onEnter = () => {
      syncSize()
      gsap.to(lens, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power3.out' })
    }
    const onLeave = () => {
      gsap.to(lens, { autoAlpha: 0, scale: 0.5, duration: 0.35, ease: 'power3.in' })
    }

    gsap.set(lens, { autoAlpha: 0, scale: 0.5 })

    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointerleave', onLeave)

    return () => {
      ro.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf([lens, pos])
    }
  }, [src])

  return (
    <div className="lens-image" ref={rootRef}>
      <img className="lens-image__base" src={src} alt={alt} loading="lazy" decoding="async" />
      <div className="lens-image__lens" ref={lensRef} aria-hidden="true">
        <img className="lens-image__inner" ref={innerRef} src={src} alt="" />
      </div>
    </div>
  )
}
