import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/cormorant-garamond'
// Real italic faces — without this the browser fakes obliques on the
// high-contrast serif and the whole typographic voice cheapens.
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/inter'

import './styles/global.css'
import './styles/chrome.css'
import './styles/sections.css'
import './styles/case-study.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
