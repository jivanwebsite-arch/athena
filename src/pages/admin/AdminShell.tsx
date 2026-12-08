import type { ReactNode } from 'react'
import { Link, useRoute } from '../../lib/router'

interface Props {
  active: 'dashboard' | 'posts' | 'editor' | 'settings'
  children: ReactNode
}

/**
 * Editorial Desk chrome — brand bar, tabs, exit to the public site.
 */
export default function AdminShell({ active, children }: Props) {
  const route = useRoute()
  const inEditor = route.parts[1] === 'new' || route.parts[1] === 'edit'

  return (
    <div className="desk">
      <header className="desk__bar">
        <div className="desk__bar-inner">
          <Link to="/admin" className="desk__brand">
            ATHENA<span>Editorial Desk</span>
          </Link>

          <nav className="desk__nav" aria-label="Editorial desk">
            <Link to="/admin" className={`desk__tab${active === 'dashboard' ? ' is-active' : ''}`}>
              Dashboard
            </Link>
            <Link to="/admin/posts" className={`desk__tab${active === 'posts' ? ' is-active' : ''}`}>
              Stories
            </Link>
            <Link
              to="/admin/settings"
              className={`desk__tab${active === 'settings' ? ' is-active' : ''}`}
            >
              Settings
            </Link>
            <Link
              to="/admin/new"
              className={`btn btn--gold desk__new${inEditor && active === 'editor' ? ' is-current' : ''}`}
            >
              New story <span className="btn__arrow">+</span>
            </Link>
            <Link to="/" className="desk__exit">
              View site ↗
            </Link>
          </nav>
        </div>
      </header>

      <div className="desk__body">{children}</div>
    </div>
  )
}
