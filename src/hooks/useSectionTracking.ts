import { useGSAP, ScrollTrigger } from '../lib/gsap'

/**
 * Registers a ScrollTrigger that reports which section owns the viewport
 * centre — drives the navigation indicator.
 */
export function useSectionTracking(
  id: string,
  onActive: (id: string) => void,
) {
  useGSAP(
    () => {
      const el = document.getElementById(id)
      if (!el) return

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) onActive(id)
        },
      })

      return () => st.kill()
    },
    { dependencies: [id, onActive] },
  )
}
