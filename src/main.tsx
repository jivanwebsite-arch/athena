import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/cinzel'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/space-grotesk'

import './styles/athena.css'
import './styles/home.css'
import './styles/article.css'
import './styles/pages.css'
import './styles/admin.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
