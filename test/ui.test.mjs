// The shared controls: @seferdesign/ui (packages/ui) and SeferUI (the Swift product). Their rendering is checked by eye and by `swift test`;
// these keep the packaging honest: one version, the peers where they belong, the two platforms in step.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { root, roleNames } from '../scripts/tokens.mjs'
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
  for (const name of ['react', 'react-dom', '@radix-ui/react-dropdown-menu', '@radix-ui/react-slot', '@radix-ui/react-tabs', '@radix-ui/react-alert-dialog', 'react-day-picker', 'date-fns', 'sonner', 'lucide-react', '@seferdesign/brand']) assert.ok(ui.peerDependencies[name], `${name} is a peer of ui`)
  for (const name of ['react', 'react-dom', 'lucide-react']) assert.equal(ui.dependencies?.[name], undefined, `${name} is not a dependency of ui`)
  const brandDeps = Object.keys({ ...brand.dependencies, ...brand.peerDependencies, ...brand.devDependencies })
  assert.deepEqual(brandDeps.filter((name) => /react|radix|lucide/.test(name)), [], 'brand has no React')
  assert.equal(ui.publishConfig.access, 'public')
})

test('the ui package exports files that exist and imports only what it declares', () => {
  const targets = Object.values(ui.exports).flatMap((value) => (typeof value === 'string' ? [value] : Object.values(value)))
  for (const target of targets.filter((t) => !t.includes('*'))) assert.ok(existsSync(join(root, 'packages/ui', target)), `${target} exists`)
  const declared = new Set([...Object.keys(ui.dependencies), ...Object.keys(ui.peerDependencies)])
  const files = [...src, { file: 'eslint.js', text: read('packages/ui/eslint.js') }]
  for (const { file, text } of files.filter(({ file }) => /\.jsx?$/.test(file))) {
    for (const [, from, bare] of text.matchAll(/^(?:import|export)\b[^;'"]*?from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]/gm)) {
      const spec = from ?? bare
      if (spec.startsWith('.')) { assert.ok(existsSync(join(root, 'packages/ui', file === 'eslint.js' ? '' : 'src', spec)), `${file}: ${spec} exists`); continue }
      const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
      assert.ok(declared.has(name), `${file} imports ${name}, which ui does not declare`)
    }
    assert.doesNotMatch(text, /from ['"](@\/|next\/)/, `${file} is not tied to an app's alias or framework`)
  }
})

test('the basic components are exported by name, one file each, with no app-specific class names', () => {
  const index = read('packages/ui/src/index.js')
  for (const name of ['Button', 'Badge', 'Alert', 'Card', 'Empty', 'Table', 'Tabs', 'Kbd', 'Skeleton', 'Spinner', 'Textarea', 'Toaster', 'PageHeading',
    'SegmentedControl', 'DatePicker', 'Calendar', 'Popover', 'Pagination', 'Breadcrumb', 'AlertDialog', 'Avatar', 'Checkbox']) {
    assert.match(index, new RegExp(`\\b${name}\\b`), `${name} is exported`)
  }
  for (const { file, text } of src.filter(({ file }) => /\.jsx$/.test(file))) {
    assert.doesNotMatch(text, /\b(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone|red|green|blue|amber|yellow)-\d/, `${file} uses roles, not Tailwind's palette`)
  }
})

test('overlays and marks take their colors from roles, not black or white', () => {
  for (const { file, text } of src.filter(({ file }) => /\.jsx$/.test(file))) {
    assert.doesNotMatch(text, /(?<![\w-])(?:bg|text|border)-(?:black|white)(?![\w-])/, `${file} uses bg-scrim, text-scrim-foreground and border-shadow`)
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
  for (const [webName, swiftName] of [['ColorPicker', 'ColorField'], ['RichSelect', 'RichMenuPicker'], ['ProgressBar', 'ProgressBar'], ['SourceLogo', 'SourceLogo'], ['Hairline', 'Hairline'], ['Chip', 'Chip'],
    ['GroupStrip', 'GroupStrip'], ['FilterBar', 'FilterBar'], ['DropdownMenuGroups', 'MenuGroup']]) {
    assert.match(web, new RegExp(`\\b${webName}\\b`), `web has ${webName}`)
    assert.match(swift, new RegExp(`struct ${swiftName}\\b`), `Apple has ${swiftName}`)
  }
})

test('the page shell is drawn with roles the brand has, and its classes are the ones apps repeat', () => {
  const css = read('packages/ui/src/shell.css')
  const used = new Set([...css.matchAll(/var\(--([a-z-]+)\)/g)].map(([, name]) => name))
  const sizes = new Set([...read('packages/npm/dist/css/theme.css').matchAll(/--([a-z-]+-(?:inset|height|width)):/g)].map(([, name]) => name))
  for (const name of used) assert.ok(roleNames.includes(name) || sizes.has(name) || name === 'row-bg', `--${name} is a brand role or size (or the row's own --row-bg)`)
  // A class takes its colors from roles (Tailwind classes), never a literal.
  assert.doesNotMatch(css.replace(/\/\*[^]*?\*\//g, ''), /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i, 'no literal color in the shell')
  for (const name of ['page-heading', 'page-description', 'heading-actions', 'section-heading', 'section-note', 'record-form', 'form-field', 'form-field-wide', 'form-label',
    'form-help', 'form-error', 'form-section', 'form-actions', 'form-select', 'task-list', 'task-row', 'task-title', 'task-meta', 'task-actions', 'hover-actions']) {
    assert.match(css, new RegExp(`\\.${name}\\b`), `.${name} is in the shell`)
  }
  assert.equal(ui.exports['./shell'].default, './src/shell.css')
  assert.match(read('packages/ui/src/ui.css'), /^@source "\.\/";$/m, 'ui.css has Tailwind scan the controls, so an app needs no @source of its own')
})

test('the shared a11y lint block names this package\'s form controls, and jsx-a11y is an optional peer', () => {
  const lint = read('packages/ui/eslint.js')
  const list = lint.match(/export const controlComponents = \[([^\]]*)\]/)[1].match(/'([^']+)'/g).map((q) => q.slice(1, -1))
  for (const control of ['Input', 'RichSelect', 'ColorPicker']) assert.ok(list.includes(control), `${control} is a control component`)
  assert.match(lint, /label-has-associated-control/)
  assert.match(lint, /no-autofocus/)
  assert.equal(ui.exports['./eslint'], './eslint.js')
  assert.ok(ui.files.includes('eslint.js'))
  assert.equal(ui.peerDependenciesMeta['eslint-plugin-jsx-a11y'].optional, true)
})

test('the sidebar, command palette and sign-in page are shared, with their peers declared and an Apple sidebar beside the web one', () => {
  const index = read('packages/ui/src/index.js')
  for (const name of ['Sidebar', 'SidebarSection', 'SidebarProvider', 'CommandPalette', 'CommandPaletteTrigger', 'LoginForm']) assert.match(index, new RegExp(`\\b${name}\\b`), `${name} is exported`)
  for (const name of ['@radix-ui/react-dialog', '@radix-ui/react-tooltip', 'cmdk']) assert.ok(ui.peerDependencies[name], `${name} is a peer of ui`)
  const swift = read('packages/apple/Sources/SeferUI/Sidebar.swift')
  for (const name of ['SidebarList', 'SidebarSection', 'SidebarRow']) assert.match(swift, new RegExp(`struct ${name}\\b`), `Apple has ${name}`)
})

test("a list's keyboard is on both platforms", () => {
  assert.match(read('packages/ui/src/index.js'), /useListKeys/)
  const swift = read('packages/apple/Sources/SeferUI/ListInteraction.swift')
  for (const name of ['listKeys', 'listSelected', 'hoverActions', 'dropTarget']) assert.match(swift, new RegExp(`func ${name}\\b`), name)
})

test('facts, activity and the composer are on both platforms under the same names', () => {
  const index = read('packages/ui/src/index.js')
  const swift = ['Facts', 'Activity', 'Composer'].map((name) => read(`packages/apple/Sources/SeferUI/${name}.swift`)).join('\n')
  for (const name of ['Facts', 'Fact', 'ActivityList', 'Composer']) {
    assert.match(index, new RegExp(`\\b${name}\\b`), `${name} is exported`)
    assert.match(swift, new RegExp(`public struct ${name}\\b`), `${name} is in SeferUI`)
  }
})
