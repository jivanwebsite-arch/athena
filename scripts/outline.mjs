/* Dump the rendered DOM outline for structure comparison. Run: node scripts/outline.mjs */
import { JSDOM } from 'jsdom'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:4173/', pretendToBeVisual: true,
})
const { window } = dom
const stub = (name, impl) => { if (!window[name]) Object.defineProperty(window, name, { value: impl, configurable: true }); if (globalThis[name] === undefined) globalThis[name] = window[name] }
stub('matchMedia', () => ({ matches: false, media: '', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }))
stub('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
stub('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } })
if (window.HTMLCanvasElement) window.HTMLCanvasElement.prototype.getContext = () => null
window.scrollTo = () => {}
for (const key of ['window','document','navigator','HTMLElement','Element','Node','SVGElement','HTMLButtonElement','HTMLImageElement','getComputedStyle','requestAnimationFrame','cancelAnimationFrame','location','history','CustomEvent','Event','MutationObserver','DOMRect']) {
  if (window[key] !== undefined) { try { Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true }) } catch {} }
}
globalThis.window = window; globalThis.document = window.document
globalThis.Window = window.Window ?? window.constructor; globalThis.self = globalThis.self ?? window

const assetsDir = join(process.cwd(), 'dist', 'assets')
const bundle = readdirSync(assetsDir).find((f) => f.endsWith('.js'))
await import(`../dist/assets/${bundle}`)
await new Promise((r) => setTimeout(r, 4200))

const walk = (el, depth) => {
  for (const child of el.children) {
    if (depth > 6) continue
    const tag = child.tagName.toLowerCase()
    if (tag === 'script' || tag === 'style') continue
    if (tag === 'img') { console.log('  '.repeat(depth) + `img alt="${(child.getAttribute('alt') || '').slice(0, 46)}"`); continue }
    if (['svg','path','br','input','textarea','select','option','hr'].includes(tag)) continue
    const cls = (child.getAttribute('class') || '').split(' ').filter(Boolean).slice(0, 2).join('.')
    const txt = [...child.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').replace(/\s+/g, ' ').slice(0, 72)
    console.log('  '.repeat(depth) + `${tag}${cls ? '.' + cls : ''}` + (txt ? ` "${txt}"` : ''))
    walk(child, depth + 1)
  }
}
const root = window.document.getElementById('root')
for (const sec of root.children) {
  console.log('== ' + sec.tagName.toLowerCase() + '.' + (sec.getAttribute('class') || ''))
  walk(sec, 1)
}

process.exit(0)
