import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/inter-tight'
import '@fontsource-variable/inter'

import './styles/global.css'
import './styles/chrome.css'
import './styles/askane.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
