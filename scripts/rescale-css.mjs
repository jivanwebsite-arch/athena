/* One-shot CSS rescale codemod:
 *  1. clamp(min, mid, max) → max(min, mid)   (drop the cap that froze zoom-out)
 *  2. every px in sizing declarations → rem   (root font-size now scales with vw)
 * Media-query preludes are untouched (they have no `prop: value;` form).
 * Run: node scripts/rescale-css.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'

const FILES = [
  'src/styles/global.css',
  'src/styles/chrome.css',
  'src/styles/sections.css',
  'src/styles/case-study.css',
]

const ALLOWED = new Set([
  'font-size', 'width', 'height', 'min-width', 'max-width', 'min-height',
  'max-height', 'gap', 'row-gap', 'column-gap', 'outline-offset',
  'outline-width', 'border-radius', 'background-size', 'box-shadow',
  'transform', 'flex-basis', 'column-width', 'text-indent', 'letter-spacing',
  'text-indent', '-webkit-text-stroke', 'text-stroke', 'outline',
  'text-shadow', 'backdrop-filter', '-webkit-backdrop-filter', 'filter',
])
const PREFIXES = ['padding', 'margin', 'border', 'inset', 'top', 'right', 'bottom', 'left']

const isAllowed = (prop) => {
  if (prop.startsWith('--')) return true // custom props (e.g. --max)
  if (ALLOWED.has(prop)) return true
  return PREFIXES.some((p) => prop === p || prop.startsWith(p + '-') || prop.startsWith(p))
}

const trimNum = (n) => {
  const r = Math.round(n * 10000) / 10000
  return String(r)
}

function splitTopLevel(s) {
  const args = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      args.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  if (cur.trim()) args.push(cur.trim())
  return args
}

function dropClampCaps(css) {
  let out = css
  for (let guard = 0; guard < 500; guard++) {
    const i = out.indexOf('clamp(')
    if (i === -1) break
    // find matching close paren
    let depth = 0
    let j = i + 5 // the '(' of clamp(
    for (; j < out.length; j++) {
      if (out[j] === '(') depth++
      else if (out[j] === ')') {
        depth--
        if (depth === 0) break
      }
    }
    const inner = out.slice(i + 6, j)
    const args = splitTopLevel(inner)
    let replacement = out.slice(i, j + 1)
    if (args.length >= 3) {
      replacement = `max(${args[0]}, ${args[1]})`
    }
    out = out.slice(0, i) + replacement + out.slice(j + 1)
  }
  return out
}

function pxToRem(css) {
  return css.replace(
    /([-a-z]+)\s*:\s*([^;{}]+)/g,
    (match, prop, value) => {
      if (!isAllowed(prop)) return match
      const next = value.replace(/(-?\d*\.?\d+)px\b/g, (m, num) => {
        const n = parseFloat(num)
        if (n === 0) return m
        return `${trimNum(n / 16)}rem`
      })
      return `${prop}: ${next}`
    },
  )
}

let totalClamp = 0
let totalPx = 0

for (const file of FILES) {
  const before = readFileSync(file, 'utf8')
  const clamps = (before.match(/clamp\(/g) || []).length
  let after = dropClampCaps(before)
  const pxBefore = (after.match(/\dpx/g) || []).length
  after = pxToRem(after)
  const pxAfter = (after.match(/\dpx/g) || []).length
  totalClamp += clamps
  totalPx += pxBefore - pxAfter
  writeFileSync(file, after)
  console.log(
    `${file}: clamps→max ${clamps}, px→rem ${pxBefore - pxAfter} (remaining px: ${pxAfter})`,
  )
}
console.log(`TOTAL: ${totalClamp} clamps capped removed, ${totalPx} px converted`)
