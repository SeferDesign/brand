// The shared controls: @seferdesign/ui (packages/ui) and SeferUI (the Swift product). Their rendering is checked by eye and by `swift test`;
// these keep the packaging honest: one version, the peers where they belong, the two platforms in step.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../scripts/tokens.mjs'
import { PACKAGES } from '../scripts/lib/projects.mjs'
import { palette, normalizeHex } from '../packages/ui/src/colors.js'

const read = (path) => readFileSync(join(root, path), 'utf8')
const json = (path) => JSON.parse(read(path))
const brand = json('packages/npm/package.json')
const ui = json('packages/ui/package.json')
const src = readdirSync(join(root, 'packages/ui/src')).map((file) => ({ file, text: read(`packages/ui/src/${file}`) }))

test('one version covers every package, and the release writes it to all of them', () => {
  assert.equal(ui.version, brand.version)
  for (const dir of Object.values(PACKAGES)) assert.ok(existsSync(join(root, dir, 'package.json')), `${dir} is a package`)
  assert.match(read('scripts/release.mjs'), /Object\.values\(PACKAGES\)/)
  const workflow = read('.github/workflows/release.yml')
  assert.match(workflow, /packages\/ui\/package\.json/)
  assert.match(workflow, /seferdesign-ui-/)
})

test('React, Radix and lucide-react are peers of @seferdesign/ui only; brand stays free of them', () => {
  assert.equal(ui.name, '@seferdesign/ui')
  for (const name of ['react', 'react-dom', '@radix-ui/react-dropdown-menu', 'lucide-react', '@seferdesign/brand']) assert.ok(ui.peerDependencies[name], `${name} is a peer of ui`)
  for (const name of ['react', 'react-dom', 'lucide-react']) assert.equal(ui.dependencies?.[name], undefined, `${name} is not a dependency of ui`)
  const brandDeps = Object.keys({ ...brand.dependencies, ...brand.peerDependencies, ...brand.devDependencies })
  assert.deepEqual(brandDeps.filter((name) => /react|radix|lucide/.test(name)), [], 'brand has no React')
  assert.equal(ui.publishConfig.access, 'public')
})

test('the ui package exports files that exist and imports only what it declares', () => {
  const targets = Object.values(ui.exports).flatMap((value) => (typeof value === 'string' ? [value] : Object.values(value)))
  for (const target of targets.filter((t) => !t.includes('*'))) assert.ok(existsSync(join(root, 'packages/ui', target)), `${target} exists`)
  const declared = new Set([...Object.keys(ui.dependencies), ...Object.keys(ui.peerDependencies)])
  for (const { file, text } of src.filter(({ file }) => /\.jsx?$/.test(file))) {
    for (const [, from, bare] of text.matchAll(/^(?:import|export)\b[^;'"]*?from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]/gm)) {
      const spec = from ?? bare
      if (spec.startsWith('.')) { assert.ok(existsSync(join(root, 'packages/ui/src', spec)), `${file}: ${spec} exists`); continue }
      const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
      assert.ok(declared.has(name), `${file} imports ${name}, which ui does not declare`)
    }
    assert.doesNotMatch(text, /from ['"](@\/|next\/)/, `${file} is not tied to an app's alias or framework`)
  }
})

test('the arrival motion is driven by the brand\'s motion variables', () => {
  const css = read('packages/ui/src/ui.css')
  const theme = read('packages/npm/dist/css/theme.css')
  for (const name of new Set(css.match(/--motion-[a-z]+/g))) assert.match(theme, new RegExp(`${name}:`), `${name} is in the brand theme`)
  assert.match(css, /@keyframes motion-rise/)
  assert.match(css, /\.motion-arrive > \*/)
  assert.match(css, /prefers-reduced-motion/)
})

test('hex colors are read in any case, with three or six digits', () => {
  assert.equal(normalizeHex('3A7BD5'), '#3a7bd5')
  assert.equal(normalizeHex(' #37D '), '#3377dd')
  assert.equal(normalizeHex('#3a7bd'), null)
  assert.equal(normalizeHex('blue'), null)
  assert.equal(normalizeHex(null), null)
})

test('the web and Apple color palettes are the same sixteen colors', () => {
  const swift = [...read('packages/apple/Sources/SeferUI/HexColor.swift').matchAll(/\.init\(name: "([^"]+)", value: "(#[0-9a-f]{6})"\)/g)].map(([, name, value]) => ({ name, value }))
  assert.equal(palette.length, 16)
  assert.deepEqual(swift, palette)
})

test('SeferUI is a second Swift product that depends on SeferBrand and nothing else', () => {
  const manifest = read('Package.swift')
  assert.match(manifest, /\.library\(name: "SeferUI", targets: \["SeferUI"\]\)/)
  assert.match(manifest, /\.target\(name: "SeferUI", dependencies: \["SeferBrand"\]/)
  assert.match(manifest, /\.target\(name: "SeferBrand", path:/, 'SeferBrand depends on no other target')
  assert.doesNotMatch(manifest, /\.package\(/, 'no outside packages')
})

test('every control the web package has an Apple twin of is named in both', () => {
  const web = src.map(({ text }) => text).join('\n')
  const swift = readdirSync(join(root, 'packages/apple/Sources/SeferUI')).map((f) => read(`packages/apple/Sources/SeferUI/${f}`)).join('\n')
  for (const [webName, swiftName] of [['ColorPicker', 'ColorField'], ['RichSelect', 'RichMenuPicker'], ['SourceLogo', 'SourceLogo'], ['Hairline', 'Hairline'], ['Chip', 'Chip'],
    ['GroupStrip', 'GroupStrip'], ['FilterBar', 'FilterBar'], ['DropdownMenuGroups', 'MenuGroup']]) {
    assert.match(web, new RegExp(`\\b${webName}\\b`), `web has ${webName}`)
    assert.match(swift, new RegExp(`struct ${swiftName}\\b`), `Apple has ${swiftName}`)
  }
})
