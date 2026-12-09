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

// let effects + timers run (entrance timelines settle in ~3s)
await new Promise((r) => setTimeout(r, 4000))

const root = window.document.getElementById('root')
const counts = {
  sections: root.querySelectorAll('section').length,
  h1: root.querySelectorAll('h1').length,
  images: root.querySelectorAll('img').length,
  buttons: root.querySelectorAll('button').length,
  nav: root.querySelectorAll('.nav').length,
  footer: root.querySelectorAll('.footer').length,
  marquee: root.querySelectorAll('.marquee').length,
  stories: root.querySelectorAll('.story').length,
  heroTitle: root.querySelectorAll('.hero__title').length,
  horizonPanels: root.querySelectorAll('.horizon__panel').length,
  scrubFill: root.querySelectorAll('[data-scrub-fill]').length,
  railItems: root.querySelectorAll('.rail__item').length,
  backdrop: root.querySelectorAll('.backdrop').length,
  carve: root.querySelectorAll('[data-carve]').length,
  crystal: root.querySelectorAll('.hero__canvas').length,
}

console.log('render:', JSON.stringify(counts))
if (counts.h1 < 1) {
  errors.push('expected at least one h1')
}
if (counts.nav !== 1 || counts.footer !== 1) {
  errors.push('nav/footer missing')
}
if (counts.sections < 7 || counts.marquee < 2 || counts.stories < 6 || counts.heroTitle !== 1) {
  errors.push('unexpected structure counts')
}
if (counts.horizonPanels !== 4 || counts.scrubFill !== 1) {
  errors.push('horizontal interlude / manifesto fill missing')
}
if (counts.railItems !== 7 || counts.backdrop !== 1 || counts.carve !== 1 || counts.crystal !== 1) {
  errors.push('signature systems missing (rail/backdrop/carve/crystal)')
}
/* ── route coverage ─────────────────────────────────────────────── */
const go = async (hash) => {
  window.location.hash = hash
  // allow the cinematic transition (~0.9s) + React render + reveals
  await new Promise((r) => setTimeout(r, 1600))
  return window.document.getElementById('root')
}

let root2 = await go('#/stories')
let n = root2.querySelectorAll('.story').length
if (n !== 7) errors.push(`#/stories expected 7 story cards, got ${n}`)
if (!/STOR/i.test(root2.querySelector('h1')?.textContent ?? '')) {
  errors.push('#/stories h1 wrong: ' + root2.querySelector('h1')?.textContent)
}

const streamBlocks = root2.querySelectorAll('.stream').length
if (streamBlocks !== 2) errors.push(`#/stories expected 2 stream blocks, got ${streamBlocks}`)
const streamTitles = [...root2.querySelectorAll('.stream__title')].map((el) => el.textContent)
if (streamTitles.join('|') !== 'Ancient Wisdom|Modern Perspectives') {
  errors.push('stream headers wrong: ' + streamTitles.join('|'))
}
const ancientChips = root2.querySelectorAll('.story__stream--ancient').length
const modernChips = root2.querySelectorAll('.story__stream--modern').length
if (ancientChips !== 3 || modernChips !== 4) {
  errors.push(`stream chips expected 3/4, got ${ancientChips}/${modernChips}`)
}

root2 = await go('#/category/culture')
n = root2.querySelectorAll('.story').length
if (n !== 1) errors.push(`#/category/culture expected 1 card, got ${n}`)
if (!root2.querySelector('.chip.is-active')) errors.push('category filter chip not active')
if (root2.querySelectorAll('.stream').length !== 0) errors.push('category view should be a flat grid')

/* ── editorial desk ── */
root2 = await go('#/admin')
if (!root2.querySelector('.desk__bar')) errors.push('#/admin desk bar missing')
const stats = root2.querySelectorAll('.desk-stat').length
if (stats !== 4) errors.push(`#/admin expected 4 stat cards, got ${stats}`)
if (!/Editorial Desk/i.test(root2.querySelector('h1')?.textContent ?? '')) {
  errors.push('#/admin h1 wrong: ' + root2.querySelector('h1')?.textContent)
}

root2 = await go('#/admin/new')
if (!root2.querySelector('.desk-editor')) errors.push('#/admin/new editor missing')
if (!root2.querySelector('.desk-field--title input')) errors.push('#/admin/new title field missing')
if (root2.querySelectorAll('.block').length < 1) errors.push('#/admin/new initial block missing')
if (!root2.querySelector('.desk-card')) errors.push('#/admin/new side cards missing')

root2 = await go('#/admin/posts')
const deskRows = root2.querySelectorAll('.desk-table tbody tr').length
if (deskRows !== 7) errors.push(`#/admin/posts expected 7 rows, got ${deskRows}`)

root2 = await go('#/admin/settings')
if (!root2.querySelector('.desk-form')) errors.push('#/admin/settings form missing')
if (!/Create a token/i.test(root2.textContent ?? '')) errors.push('#/admin/settings help missing')

root2 = await go('#/admin/edit/the-library-at-the-end-of-sleep')
const titleInput = root2.querySelector('.desk-field--title input')
if (!titleInput || titleInput.value !== 'The Library at the End of Sleep') {
  errors.push('#/admin/edit did not load the story into the form')
}

root2 = await go('#/admin/definitely-not-a-page')
if (root2.querySelector('.desk__bar')) errors.push('unknown admin route should 404')

root2 = await go('#/article/marble-has-a-memory')
if (!/Marble Has a Memory/.test(root2.querySelector('h1')?.textContent ?? '')) {
  errors.push('article h1 wrong: ' + root2.querySelector('h1')?.textContent)
}
if (root2.querySelectorAll('.progress').length !== 1) errors.push('reading progress missing')
if (root2.querySelectorAll('.pn').length !== 2) errors.push('prev/next nav missing')
if (root2.querySelectorAll('.post__related-grid .story').length !== 3) {
  errors.push('related stories missing')
}
if (root2.querySelectorAll('.post__body p').length < 5) errors.push('article body too short')
if (!window.document.title.includes('Marble')) errors.push('document title not updated')

root2 = await go('#/about')
if (!/ABOUT/i.test(root2.querySelector('h1')?.textContent ?? '')) errors.push('about h1 missing')

root2 = await go('#/definitely-not-a-page')
if (root2.querySelectorAll('.notfound').length !== 1) errors.push('404 route failed')

root2 = await go('')
if (root2.querySelectorAll('.hero').length !== 1) errors.push('return to home failed')

console.log(errors.length ? `ERRORS (${errors.length}):` : 'NO RUNTIME ERRORS')
errors.slice(0, 20).forEach((e) => console.log(' -', e))

process.exit(errors.length ? 1 : 0)
