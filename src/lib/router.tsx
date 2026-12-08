/**
 * Minimal hash router — dependency-free and GitHub-Pages safe
 * (deep links work without server rewrites; document base never changes,
 * so relative image paths keep resolving correctly).
 */
import { useEffect, useState, type ReactNode, type AnchorHTMLAttributes } from 'react'

export interface Route {
  path: string
  parts: string[]
}

function parse(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const path = raw.startsWith('/') ? raw : `/${raw}`
  return { path, parts: path.split('/').filter(Boolean) }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    const onChange = () => setRoute(parse())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function navigate(to: string): void {
  window.location.hash = to
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
  children: ReactNode
}

export function Link({ to, children, ...rest }: LinkProps) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  )
}
