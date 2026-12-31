// What `brand` writes for an Apple app (packages/npm/bin): the Lucide catalog and AccentColor.colorset; and the status roles.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root, themes, themeNames, parseColor } from '../scripts/tokens.mjs'
import { parseIconList, drawing, resolveIcon, lucideCatalog, accentColorset } from '../packages/npm/bin/lib.mjs'
import { statusColor } from '../packages/npm/dist/index.js'

const bin = join(root, 'packages/npm/bin/brand.mjs')
const SVG = '<!-- @license lucide-static v1 - ISC -->\n<svg\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n>\n  <path d="M0 0" />\n</svg>\n'
const fixture = () => {
  const dir = mkdtempSync(join(tmpdir(), 'brand-test-'))
  const icons = join(dir, 'icons')
  mkdirSync(icons)
  for (const n of ['bell', 'plus', 'heart']) writeFileSync(join(icons, `${n}.svg`), SVG)
  return { dir, icons }
}
const run = (...args) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' })

test('an icon list takes names by space or line, comments, and drops repeats', () => {
  assert.deepEqual(parseIconList('bell plus-bold  # the toolbar\nheart\nbell\n# nothing\n'), ['bell', 'plus-bold', 'heart'])
  assert.throws(() => parseIconList('bell Not_A_Name'), /Not_A_Name/)
})

test('an icon is drawn black at 16 pt with its stroke changed for a variant', () => {
  const plain = drawing(SVG)
  assert.match(plain, /^<svg/)
  assert.doesNotMatch(plain, /currentColor|<!--|"24"/)
  assert.match(plain, /width="16"/)
  assert.match(drawing(SVG, { filled: true }), /fill="#000000"/)
  assert.match(drawing(SVG, { stroke: '3' }), /stroke-width="3"/)
})

test('a variant resolves to its icon, and an icon named like a variant is itself', () => {
  const has = (f) => ['plus', 'search'].includes(f)
  assert.deepEqual(resolveIcon('plus-bold', has), { file: 'plus', filled: false, stroke: '3' })
  assert.deepEqual(resolveIcon('search-medium', has), { file: 'search', filled: false, stroke: '2.5' })
  assert.deepEqual(resolveIcon('plus-filled', has), { file: 'plus', filled: true, stroke: null })
  assert.equal(resolveIcon('nope', has), null)
  assert.deepEqual(resolveIcon('plus-bold', (f) => f === 'plus-bold'), { file: 'plus-bold', filled: false, stroke: null })
})

test('the catalog has an image set per icon, and says which icon is missing', () => {
  const read = (f) => (['bell', 'plus'].includes(f) ? SVG : null)
  const files = lucideCatalog(['bell', 'plus-bold'], read)
  assert.deepEqual(Object.keys(files).sort(), ['Contents.json', 'lucide-bell.imageset/Contents.json', 'lucide-bell.imageset/bell.svg', 'lucide-plus-bold.imageset/Contents.json', 'lucide-plus-bold.imageset/plus-bold.svg'])
  const set = JSON.parse(files['lucide-bell.imageset/Contents.json'])
  assert.equal(set.properties['template-rendering-intent'], 'template')
  assert.equal(set.properties['preserves-vector-representation'], true)
  assert.throws(() => lucideCatalog(['bell', 'bel'], read), /No Lucide icon called bel$/)
})

test('brand lucide writes the catalog, is a no-op the second time, and removes an icon taken off the list', () => {
  const { dir, icons } = fixture()
  const list = join(dir, 'icons.txt')
  const out = join(dir, 'Assets.xcassets', 'Lucide')
  writeFileSync(list, 'bell heart plus-bold\n')
  let r = run('lucide', list, '--out', out, '--source', icons)
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(readdirSync(out).sort(), ['Contents.json', 'lucide-bell.imageset', 'lucide-heart.imageset', 'lucide-plus-bold.imageset'])
  assert.match(readFileSync(join(out, 'lucide-plus-bold.imageset/plus-bold.svg'), 'utf8'), /stroke-width="3"/)
  assert.match(run('lucide', list, '--out', out, '--source', icons).stdout, /0 files written, 0 icons removed/)
  mkdirSync(join(out, 'AppLogo.imageset'))
  writeFileSync(list, 'bell\n')
  r = run('lucide', list, '--out', out, '--source', icons)
  assert.match(r.stdout, /2 icons removed/)
  assert.deepEqual(readdirSync(out).sort(), ['AppLogo.imageset', 'Contents.json', 'lucide-bell.imageset'], 'only Lucide image sets are removed')
  writeFileSync(list, 'bell nope\n')
  r = run('lucide', list, '--out', out, '--source', icons)
  assert.equal(r.status, 1)
  assert.match(r.stderr, /No Lucide icon called nope/)
})

const components = (c) => ['red', 'green', 'blue'].map((k) => Math.round(Number(c.components[k]) * 255))
const asHex = (rgb) => '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('')

test("AccentColor.colorset is each app's primary, light and dark, to the exact 8-bit value", () => {
  for (const [app, theme] of [['pm', 'pm'], ['doors', 'doors'], ['biz', 'biz'], ['dispatch', 'dispatch'], ['reader', 'reader'], ['github-actions', 'github-actions']]) {
    const { colors } = JSON.parse(accentColorset(app)['AccentColor.colorset/Contents.json'])
    assert.equal(colors.length, 2)
    assert.equal(colors[1].appearances[0].value, 'dark')
    assert.equal(asHex(components(colors[0].color)), themes[theme].light.primary, `${app} light`)
    assert.equal(asHex(components(colors[1].color)), themes[theme].dark.primary, `${app} dark`)
  }
  assert.throws(() => accentColorset('nope'), /No app "nope"/)
})

test('brand accent writes the colorset into an asset catalog', () => {
  const { dir } = fixture()
  const r = run('accent', 'pm', '--out', join(dir, 'Assets.xcassets'))
  assert.equal(r.status, 0, r.stderr)
  assert.ok(existsSync(join(dir, 'Assets.xcassets/AccentColor.colorset/Contents.json')))
  assert.match(run('accent', 'pm', '--out', join(dir, 'Assets.xcassets')).stdout, /already current/)
  assert.equal(run('accent', 'nope', '--out', dir).status, 1)
})

test('the npm package ships the command', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8'))
  assert.equal(pkg.bin.brand, './bin/brand.mjs')
  assert.ok(pkg.files.includes('bin'))
  assert.ok(existsSync(join(root, 'packages/npm', pkg.bin.brand)))
  assert.match(readFileSync(join(root, 'packages/npm/bin/brand.mjs'), 'utf8'), /^#!\/usr\/bin\/env node/)
})

// ---- status colors

test('status colors are roles in every theme, the greens and ambers of success and warning, and the quiet grey of subtle-foreground', () => {
  for (const name of themeNames) for (const mode of ['light', 'dark']) {
    const t = themes[name][mode]
    assert.equal(t['status-active'], t.success)
    assert.equal(t['status-paused'], t.warning)
    assert.equal(t['status-done'], t['subtle-foreground'])
  }
})

test('active and paused marks show against the page and the card (3:1), done is quiet and always beside its label', () => {
  const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => { const [x, y] = [lum(parseColor(a)), lum(parseColor(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  for (const name of themeNames) for (const mode of ['light', 'dark']) {
    const t = themes[name][mode]
    for (const role of ['status-active', 'status-paused']) for (const ground of ['background', 'card']) {
      assert.ok(ratio(t[role], t[ground]) >= 3, `${name} ${mode}: ${role} on ${ground} is ${ratio(t[role], t[ground]).toFixed(2)}:1`)
    }
  }
})

test('statusColor reads the role: active, paused, anything else is done', () => {
  assert.equal(statusColor('active', 'pm', 'dark'), themes.pm.dark['status-active'])
  assert.equal(statusColor('Paused'), themes.base.light['status-paused'])
  assert.equal(statusColor('archived', 'pm', 'light'), themes.pm.light['status-done'])
})
