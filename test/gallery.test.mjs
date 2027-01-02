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

function type(window, input, text) {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, text)
  input.dispatchEvent(new window.Event('input', { bubbles: true }))
}

test('DatePicker reads a typed date, refuses one that is none and picks from the calendar', async () => {
  const { window, document } = await render()
  const field = document.querySelector('[data-test="date"]')
  const input = field.querySelector('input')
  const value = () => field.querySelector('output').textContent
  assert.equal(input.value, 'March 14th, 2026')
  type(window, input, '4/2/2026')
  await wait(5)
  assert.equal(value(), '2026-04-02')
  assert.equal(input.value, '4/2/2026', 'what was typed stays as typed')
  type(window, input, 'soon')
  await wait(5)
  assert.equal(value(), '2026-04-02', 'text that is no date changes nothing')
  assert.equal(input.validationMessage, 'Enter a valid date.')
  type(window, input, '3/1/2026')
  await wait(5)
  assert.equal(value(), '2026-04-02', 'nor does one before min')
  assert.equal(input.validationMessage, 'Date is out of range.')
  type(window, input, '')
  await wait(5)
  assert.equal(value(), '')
  assert.equal(input.validationMessage, '')
  type(window, input, '2026-03-14')
  await wait(5)
  field.querySelector('button').click()
  await wait(20)
  const day = (number) => [...document.querySelectorAll('[data-slot="popover-content"] td button')].find((button) => button.textContent === number)
  assert.ok(day('9').disabled, 'a day before min cannot be picked')
  day('20').click()
  await wait(20)
  assert.equal(value(), '2026-03-20')
  assert.equal(input.value, 'March 20th, 2026')
  assert.equal(document.querySelector('[data-slot="popover-content"]'), null, 'picking closes the calendar')
})

test('SegmentedControl marks the chosen view, and Pagination moves between pages', async () => {
  const { document } = await render()
  const segments = document.querySelector('[data-test="segments"]')
  const pressed = () => [...segments.querySelectorAll('[aria-pressed="true"]')].map((button) => button.textContent)
  assert.deepEqual(pressed(), ['List'])
  assert.equal(segments.querySelector('[aria-current="page"]').textContent, 'Today')
  segments.querySelectorAll('button')[1].click()
  await wait(5)
  assert.deepEqual(pressed(), ['Board'])

  const pages = document.querySelector('[data-test="pages"]')
  const shown = () => [...pages.querySelectorAll('li')].map((item) => item.textContent)
  assert.deepEqual(shown(), ['Previous', '1', 'More pages', '4', '5', '6', 'More pages', '20', 'Next'])
  pages.querySelector('[aria-label="Go to next page"]').click()
  await wait(5)
  assert.equal(pages.querySelector('[aria-current="page"]').textContent, '6')
})

test('Avatar shows initials until the picture loads, and keeps them when it fails', async () => {
  const { window, document } = await render()
  const avatar = document.querySelector('[data-test="avatar"] [data-slot="avatar"]')
  assert.equal(avatar.textContent, 'SL')
  avatar.querySelector('img')?.dispatchEvent(new window.Event('error'))
  await wait(5)
  assert.equal(avatar.querySelector('img'), null)
  assert.equal(avatar.textContent, 'SL')
})

test('⌘B toggles the sidebar, but not from a text field', async () => {
  const { window, document } = await render()
  const press = (target) => target.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'b', metaKey: true, bubbles: true, cancelable: true }))
  press(document.querySelector('textarea'))
  await wait(10)
  assert.doesNotMatch(document.cookie, /sidebar_state/)
  press(document.body)
  await wait(10)
  assert.match(document.cookie, /sidebar_state=false/)
})
