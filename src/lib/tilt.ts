/**
 * Delegated 3D tilt for [data-tilt] elements (cards). Pointer position
 * maps to a perspective rotate — disabled for touch and reduced motion.
 * Returns a cleanup function.
 */
export function initTilt(): () => void {
  if (
    window.matchMedia('(hover: none), (pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {}
  }

  let active: HTMLElement | null = null

  const reset = () => {
    if (active) {
      active.style.transform = ''
      active = null
    }
  }

  const onMove = (e: PointerEvent) => {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tilt]') ?? null
    if (el !== active) {
      reset()
      active = el
    }
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    const strength = Number.parseFloat(el.dataset.tilt || '') || 7
    el.style.transform = `perspective(950px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(
      px * strength
    ).toFixed(2)}deg) translateY(-4px)`
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onMove, { passive: true })
  window.addEventListener('blur', reset)

  return () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onMove)
    window.removeEventListener('blur', reset)
    reset()
  }
}
