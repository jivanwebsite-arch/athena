import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const motionQuery =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null

export function prefersReducedMotion(): boolean {
  return motionQuery?.matches ?? false
}

export function isCoarsePointer(): boolean {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(hover: none), (pointer: coarse)').matches
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
