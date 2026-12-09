import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/playfair-display'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/inter-tight'

import './styles/athena.css'
import './styles/home.css'
import './styles/article.css'
import './styles/pages.css'
import './styles/admin.css'

import App from './App'

try {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
} catch {
  /* Animation/boot failure: show everything statically. */
  document.documentElement.classList.remove('is-js')
}
