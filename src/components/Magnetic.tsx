import { useRef, type ReactNode } from 'react'
import { gsap, useGSAP, prefersReducedMotion, isCoarsePointer } from '../lib/gsap'

interface Props {
  children: ReactNode
  /** How far the element follows the cursor, 0–1 */
  strength?: number
  className?: string
}

/**
 * Magnetic hover wrapper — the element leans toward the cursor and springs
 * back on leave. Desktop, pointer-fine, motion-allowed devices only.
 */
export default function Magnetic({ children, strength = 0.35, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      if (prefersReducedMotion() || isCoarsePointer()) return

      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect()
        const relX = e.clientX - rect.left - rect.width / 2
        const relY = e.clientY - rect.top - rect.height / 2
        xTo(relX * strength)
        yTo(relY * strength)
      }

      const onLeave = () => {
        xTo(0)
        yTo(0)
      }

      el.addEventListener('mousemove', onMove)
      el.addEventListener('mouseleave', onLeave)

      return () => {
        el.removeEventListener('mousemove', onMove)
        el.removeEventListener('mouseleave', onLeave)
      }
    },
    { scope: ref, dependencies: [strength] },
  )

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: 'inline-block', willChange: 'transform' }}
    >
      {children}
    </span>
  )
}
