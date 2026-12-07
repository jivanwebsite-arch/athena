import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' makes the production build portable — it works on GitHub Pages
// project sites (username.github.io/athena/) as well as any subpath or domain.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Allow the Arena preview host (and any static host) in dev/preview
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
})
