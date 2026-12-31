import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { JSDOM, VirtualConsole } from 'jsdom'
import { galleryScript } from '../scripts/gallery.mjs'

// Every control of packages/ui is drawn for real in a DOM (no screen): a file that does not parse fails the bundle, one that throws while
// rendering fails here.

let script
const open = []
before(async () => { script = await galleryScript() })
after(() => open.forEach((dom) => dom.window.close()))

async function render(query = '') {
  const errors = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', (error) => errors.push(error.message))
  virtualConsole.on('error', (...args) => errors.push(args.join(' ')))
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: `https://gallery.test/${query}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole })
  open.push(dom)
  const { window } = dom
  // What a browser has and jsdom lacks.
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  window.Element.prototype.scrollIntoView = () => {}
  window.eval(script)
  await wait(50)
  return { window, document: window.document, errors }
}

test('every export of packages/ui is in the gallery', async () => {
  const { window } = await render()
  const source = readFileSync(new URL('./gallery.jsx', import.meta.url), 'utf8').replace(/const \{[\s\S]*?\} = UI/, '')
  // Plain values and helpers, not things that draw.
  const helpers = new Set(['buttonVariants', 'badgeVariants', 'alertVariants', 'palette', 'normalizeHex', 'movedIndex', 'cn'])
  const missing = [...window.galleryExports].filter((name) => !helpers.has(name) && !new RegExp(`(<|\\b)${name}\\b`).test(source))
  assert.deepEqual(missing, [])
})

test('the page of controls renders without an error', async () => {
  const { document, errors } = await render()
  assert.deepEqual(errors, [])
  assert.ok(document.querySelector('[data-slot="composer"]'))
  assert.ok(document.querySelector('[data-slot="command-palette-trigger"]'))
})

test('everything that opens over the page renders', async () => {
  const names = (await render()).window.galleryOverlays
  for (const name of names) {
    const { document, errors } = await render(`?open=${name}`)
    assert.deepEqual(errors, [], name)
    assert.ok(document.body.textContent.trim() || name === 'toast', `${name} drew nothing`)
  }
})

test('ColorPicker keeps a six-digit color as it is typed', async () => {
  const { window, document } = await render()
  const input = document.querySelector('[data-test="color"] input:not([type="color"])')
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  for (const text of ['#', '#3', '#3a', '#3a7', '#3a7b', '#3a7bd', '#c24', '#c2412d']) {
    set.call(input, text)
    input.dispatchEvent(new window.Event('input', { bubbles: true }))
    await wait(5)
    assert.equal(input.value, text)
  }
  assert.equal(document.querySelector('[data-test="color"] output').textContent, '#c2412d')
})
