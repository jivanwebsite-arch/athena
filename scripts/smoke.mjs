/* Smoke test: mount the production bundle in jsdom and report any
   uncaught errors. Run: node scripts/smoke.mjs (after npm run build) */
import { JSDOM } from 'jsdom'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const errors = []
const dom = new JSDOM(
  `<!doctype html><html><body><div id="root"></div></body></html>`,
  {
    url: 'http://localhost:4173/',
    pretendToBeVisual: true,
    virtualConsole: new (await import('jsdom')).VirtualConsole().on(
      'jsdomError',
      (e) => {
        if (!/not implemented/i.test(String(e?.message ?? e))) {
          errors.push(`jsdomError: ${e?.message ?? e}`)
        }
      },
    ),
  },
)

const { window } = dom

// --- globals the bundle expects -----------------------------------------
const stub = (name, impl) => {
  if (!window[name]) {
    Object.defineProperty(window, name, { value: impl, configurable: true })
  }
  // bare identifiers in the bundle resolve against globalThis, not jsdom's window
  if (globalThis[name] === undefined) globalThis[name] = window[name]
}
stub('matchMedia', () => ({
  matches: false,
  media: '',
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  onchange: null,
  dispatchEvent: () => false,
}))
stub('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})
stub('IntersectionObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
})
if (window.HTMLCanvasElement) {
  window.HTMLCanvasElement.prototype.getContext = () => null
}
window.scrollTo = () => {}

// NOTE: never alias `performance` — jsdom's wrapper recurses when replaced.
for (const key of [
  'window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node',
  'SVGElement', 'HTMLButtonElement', 'HTMLImageElement', 'getComputedStyle',
  'requestAnimationFrame', 'cancelAnimationFrame', 'location',
  'history', 'CustomEvent', 'Event', 'MutationObserver', 'DOMRect',
]) {
  if (window[key] !== undefined) {
    try {
      Object.defineProperty(globalThis, key, {
        value: key === 'location' || key === 'history' || key === 'navigator'
          ? window[key]
          : window[key],
        configurable: true,
        writable: true,
      })
    } catch { /* ignore */ }
  }
}
globalThis.window = window
globalThis.document = window.document
// Browser constructors that libraries reference as bare globals
globalThis.Window = window.Window ?? window.constructor
globalThis.self = globalThis.self ?? window

// --- import the built bundle --------------------------------------------
const assetsDir = join(process.cwd(), 'dist', 'assets')
const bundle = readdirSync(assetsDir).find((f) => f.endsWith('.js'))

window.addEventListener('error', (e) => errors.push(`error: ${e.message}`))
process.on('uncaughtException', (e) => errors.push(`uncaught: ${e.message}`))
process.on('unhandledRejection', (e) => errors.push(`rejection: ${e}`))

try {
  await import(`../dist/assets/${bundle}`)
} catch (e) {
  errors.push(`import failed: ${e.message}`)
}

// let effects + timers run — the preloader completes at ~3s
await new Promise((r) => setTimeout(r, 4000))

const root = window.document.getElementById('root')
const counts = {
  sections: root.querySelectorAll('section').length,
  h1: root.querySelectorAll('h1').length,
  images: root.querySelectorAll('img').length,
  buttons: root.querySelectorAll('button').length,
  preloader: root.querySelectorAll('.preloader').length,
  nav: root.querySelectorAll('.nav').length,
  heroChars: root.querySelectorAll('.hero__title .char').length,
}

console.log('render:', JSON.stringify(counts))
if (counts.preloader !== 0) {
  errors.push('preloader did not finish/remove within 4s')
}
if (counts.sections !== 10 || counts.h1 !== 1 || counts.heroChars !== 37) {
  errors.push('unexpected structure counts')
}
console.log(errors.length ? `ERRORS (${errors.length}):` : 'NO RUNTIME ERRORS')
errors.slice(0, 20).forEach((e) => console.log(' -', e))

process.exit(errors.length ? 1 : 0)
