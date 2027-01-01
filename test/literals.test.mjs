// The checks that keep literals out of apps: the count (`brand literals`, packages/npm/bin/literals.mjs), the ESLint rule and the Stylelint
// config. They share one definition of a color literal, so these pin it down: what is flagged, and what is let through on purpose.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { spawnSync, execFileSync } from 'node:child_process'
import { root } from '../scripts/tokens.mjs'
import { colorLiterals, findLiterals, countLiterals, tally, compareToBaseline, lowerBaseline, RULES } from '../packages/npm/bin/literals.mjs'
import { noColorLiterals, brandLiterals, defaultIgnores } from '../packages/npm/eslint.js'
import stylelint from '../packages/npm/stylelint.js'

const bin = join(root, 'packages/npm/bin/brand.mjs')
const brand = JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8'))

/** A git checkout with `files` ({ path: text }) in it, none committed: the count reads git's list of files. */
function checkout(files) {
  const dir = mkdtempSync(join(tmpdir(), 'brand-literals-'))
  execFileSync('git', ['init', '--quiet'], { cwd: dir })
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  return dir
}
const cli = (...args) => spawnSync(process.execPath, [bin, 'literals', ...args], { encoding: 'utf8' })

test('hex colors and color functions are literals, whatever the case or length', () => {
  assert.deepEqual(colorLiterals("color: '#1A2B3C'; border: 1px solid #fff"), ['#1A2B3C', '#fff'])
  assert.deepEqual(colorLiterals('fill="#1a2b3c80"'), ['#1a2b3c80'])
  assert.deepEqual(colorLiterals('background: #000;'), ['#000'])
  assert.deepEqual(colorLiterals('a: rgb(0 0 0 / 50%); b: rgba(0,0,0,.5); c: hsl(210 40% 50%); d: oklch(0.5 0.1 200)').length, 4)
})

test('values that come from a role or from data are not literals', () => {
  assert.deepEqual(colorLiterals('rgb(var(--primary) / 50%)'), [])
  assert.deepEqual(colorLiterals('hsl(${hue} 50% 50%)'), [])
  assert.deepEqual(colorLiterals('color-mix(in oklab, var(--primary) 20%, transparent)'), [])
  assert.deepEqual(colorLiterals('var(--primary)'), [])
})

test('what only looks like a color is not one: issue numbers, links, ids, entities', () => {
  assert.deepEqual(colorLiterals('Fixes #123 (#313)'), [])
  assert.deepEqual(colorLiterals('href="#faq"'), [])
  assert.deepEqual(colorLiterals('#fade { margin: 0 }'), [])
  assert.deepEqual(colorLiterals('&#8212; &#x2014;'), [])
  assert.deepEqual(colorLiterals('a#abc'), [])
})

test('a class from Tailwind\'s palette is a literal; a role class is not', () => {
  assert.deepEqual(colorLiterals('className="text-teal-600 dark:hover:bg-red-500/20 border-t-slate-200"'), ['text-teal-600', 'bg-red-500', 'border-t-slate-200'])
  assert.deepEqual(colorLiterals('bg-primary text-muted-foreground bg-chart-2 text-scrim-foreground from-transparent stroke-2 to-blue'), [])
})

test('a sparkles icon and a middle dot between facts are counted', () => {
  const dir = checkout({
    'App/View.swift': 'Lucide("sparkles")\nText("2 projects \u00b7 9 open")\nLucide("wand")\n',
    'app/page.jsx': "import { Sparkles } from 'lucide-react'\nconst a = `${n} \u00b7 ${m}`\n",
  })
  assert.deepEqual(countLiterals(dir, 'apple'), { colors: 0, 'SF Symbols': 0, 'system fonts': 0, 'sparkles icons': 1, 'separator dots': 1 })
  assert.deepEqual(countLiterals(dir, 'web'), { colors: 0, 'other icon sets': 0, 'sparkles icons': 1, 'separator dots': 1 })
})

test('a Swift color made from data is not a literal', () => {
  const dir = checkout({
    'App/View.swift': [
      'let a = Color(hex: client.color)',
      'let b = Color(hex: project?.clientColor) ?? Theme.tertiary',
      'let c = Color(red: rgb.r, green: rgb.g, blue: rgb.b)',
      'let d = NSColor(white: level, alpha: 1)',
      'let e = Color(hex: client.color ?? "#888888")',
      'let f = Color(hex: 0x14312e)',
    ].join('\n') + '\n',
  })
  assert.deepEqual(countLiterals(dir, 'apple'), { colors: 2, 'SF Symbols': 0, 'system fonts': 0, 'sparkles icons': 0, 'separator dots': 0 })
})

test('the count finds literals per category, and skips tests, generated code, comments and allowed lines', () => {
  const dir = checkout({
    'app/page.jsx': "const a = '#ffffff'\nconst b = 'rgb(0 0 0 / .2)'\nconst ok = 'var(--primary)'\n// a note about #ff0000\n",
    'app/data.js': "// brand-allow: a client's color\nconst c = '#419f95'\nconst d = '#123456' // brand-allow\nconst e = '#aabbcc'\n// eslint-disable-next-line brand/no-color-literals -- data\nconst f = '#ddeeff'\n",
    'app/icons.jsx': "import { Home } from 'lucide-react'\nimport { FaHome } from 'react-icons/fa'\nimport x from '@heroicons/react/24/solid'\n",
    'app/styles.css': '.a { color: #fff; }\n.b { color: var(--muted); }\n',
    'public/logo.js': "const x = '#ffffff'\n",
    'app/page.test.js': "const x = '#ffffff'\n",
    'test/helper.js': "const x = '#ffffff'\n",
    'node_modules/pkg/index.js': "const x = '#ffffff'\n",
  })
  assert.deepEqual(countLiterals(dir, 'web'), { colors: 4, 'other icon sets': 2, 'sparkles icons': 0, 'separator dots': 0 })
  const colors = findLiterals(dir, 'web').filter((f) => f.category === 'colors').map((f) => `${f.file}:${f.line}`).sort()
  // data.js line 4 is not covered by the marker at the end of line 3: only a comment line covers the line below it.
  assert.deepEqual(colors, ['app/data.js:4', 'app/page.jsx:1', 'app/page.jsx:2', 'app/styles.css:1'])
})

test('Swift: color initializers, hex integers and SF Symbols are literals; Generated and Tests are not', () => {
  const dir = checkout({
    'App/View.swift': [
      'let a = Color(red: 0.1, green: 0.2, blue: 0.3)',
      'let b = Color(hex: "#ff0000")',
      'let c = Color(.sRGB, red: 1, green: 0, blue: 0)',
      'let d = NSColor(white: 0.5, alpha: 1)',
      'let e = Color.orange',
      'let f = 0xFF8800',
      'Image(systemName: "star")',
      'Label("Go", systemImage: "play")',
      'let ok = theme.mutedForeground',
      'let w = Font.Weight.black',
      '// Color(red: 1) in a comment',
      'let g = Color(red: 1, green: 1, blue: 1) // brand-allow: a client color',
    ].join('\n') + '\n',
    'App/Generated/Colors.swift': 'let a = Color(red: 0, green: 0, blue: 0)\n',
    'AppTests/ViewTests.swift': 'let a = Color(red: 0, green: 0, blue: 0)\n',
    'App/Models/ThemeTests.swift': 'let a = Color(red: 0, green: 0, blue: 0)\n',
  })
  assert.deepEqual(countLiterals(dir, 'apple'), { colors: 6, 'SF Symbols': 2, 'system fonts': 0, 'sparkles icons': 0, 'separator dots': 0 })
})

test('a folder that is not a git checkout is an error, not a zero', () => {
  const dir = mkdtempSync(join(tmpdir(), 'brand-literals-'))
  assert.throws(() => findLiterals(dir, 'web'), /not in a git checkout/)
  assert.throws(() => findLiterals(dir, 'android'), /Unknown kind/)
})

test('the baseline only goes down', () => {
  const counts = { colors: 3, 'other icon sets': 0 }
  const same = compareToBaseline(counts, { colors: 3 })
  assert.deepEqual(same.over.concat(same.under), [])
  assert.deepEqual(compareToBaseline(counts, { colors: 2 }).over.map((r) => r.category), ['colors'])
  assert.deepEqual(compareToBaseline(counts, { colors: 5 }).under.map((r) => r.category), ['colors'])
  assert.deepEqual(compareToBaseline(counts, {}).over.map((r) => r.category), ['colors'], 'no baseline allows none')
  assert.deepEqual(lowerBaseline({ colors: 1 }, { colors: 3 }), { colors: 1 })
  assert.deepEqual(lowerBaseline({ colors: 7 }, { colors: 3 }), { colors: 3 }, 'never raised')
  assert.deepEqual(lowerBaseline({ colors: 7 }, {}), { colors: 7 }, 'a new category starts at its count')
  assert.deepEqual(tally([{ category: 'colors' }, { category: 'colors' }], 'apple'), { colors: 2, 'SF Symbols': 0, 'system fonts': 0, 'sparkles icons': 0, 'separator dots': 0 })
})

test('brand literals fails above the baseline, passes at it, and ratchets it down with --update', () => {
  const dir = checkout({ 'package.json': '{}', 'src/a.js': "const a = '#ffffff'\nconst b = '#000000'\n" })

  const none = cli(dir)
  assert.equal(none.status, 1, 'no baseline allows none')
  assert.match(none.stdout, /colors\s+2\s+baseline\s+0\s+OVER by 2/)
  assert.match(none.stdout, /src\/a\.js:1/)

  assert.equal(cli(dir, '--update').status, 0, 'with no baseline, --update starts one at today\'s numbers')
  assert.deepEqual(JSON.parse(readFileSync(join(dir, '.brand-literals.json'), 'utf8')), { colors: 2, 'other icon sets': 0, 'sparkles icons': 0, 'separator dots': 0 })
  writeFileSync(join(dir, '.brand-literals.json'), '{"colors": 2}\n')
  assert.equal(cli(dir).status, 0)

  writeFileSync(join(dir, 'src/b.js'), "const c = '#111111'\n")
  const over = cli(dir)
  assert.equal(over.status, 1)
  assert.match(over.stdout, /FAILED: colors 3 > 2/)
  assert.equal(cli(dir, '--update').status, 1, '--update does not raise a baseline')
  assert.equal(JSON.parse(readFileSync(join(dir, '.brand-literals.json'), 'utf8')).colors, 2)
  writeFileSync(join(dir, 'src/b.js'), '')

  writeFileSync(join(dir, 'src/a.js'), "const a = '#ffffff'\n")
  assert.match(cli(dir).stdout, /under: lower the baseline/)
  assert.equal(cli(dir, '--update').status, 0)
  assert.equal(JSON.parse(readFileSync(join(dir, '.brand-literals.json'), 'utf8')).colors, 1)
})

test('brand literals reads the kind from the folder, or needs --kind, and a baseline can sit elsewhere', () => {
  const web = checkout({ 'package.json': '{}', 'a.js': 'const x = 1\n' })
  assert.match(cli(web).stdout, /\(web,/)
  const mono = checkout({ 'package.json': '{}', 'Package.swift': '', 'a.js': 'const x = 1\n' })
  const unknown = cli(mono)
  assert.equal(unknown.status, 1)
  assert.match(unknown.stderr, /--kind web or apple/)
  assert.equal(cli(mono, '--kind', 'apple').status, 0)
  assert.equal(cli(mono, '--kind', 'web', '--baseline', join(mono, 'nope.json')).status, 1)
  const apple = checkout({ 'App.xcodeproj/project.pbxproj': '', 'V.swift': 'Image(systemName: "x")\n' })
  assert.match(cli(apple).stdout, /\(apple,/)
  writeFileSync(join(apple, 'base.json'), '{"SF Symbols": 1}')
  assert.equal(cli(apple, '--baseline', join(apple, 'base.json')).status, 0)
})

test('sync-projects reports with the same count the CI check uses', () => {
  const text = readFileSync(join(root, 'scripts/sync-projects.mjs'), 'utf8')
  assert.match(text, /from '\.\.\/packages\/npm\/bin\/literals\.mjs'/)
  assert.doesNotMatch(text, /git.*grep/, 'no second copy of the patterns')
})

// ---------------------------------------------------------------- the ESLint rule

/** Runs the rule on text the way ESLint feeds it: strings and template pieces. */
function lint(strings, options = {}) {
  const reports = []
  const rule = noColorLiterals.create({ options: options.allow ? [{ allow: options.allow }] : [], report: (r) => reports.push(r) })
  for (const value of strings) {
    if (typeof value === 'string') rule.Literal({ type: 'Literal', value })
    else if (value.template) rule.TemplateElement({ type: 'TemplateElement', value: { raw: value.template, cooked: value.template } })
    else rule.Literal({ type: 'Literal', value: value.number })
  }
  return reports.map((r) => r.data.value)
}

test('the ESLint rule reports literal colors in strings and templates, and only those', () => {
  assert.deepEqual(lint(['#fff', 'x', { number: 255 }, 'var(--primary)']), ['#fff'])
  assert.deepEqual(lint([{ template: '1px solid #1a2b3c' }, { template: 'rgb(var(--x))' }]), ['#1a2b3c'])
  assert.deepEqual(lint(['Fixes #123']), [])
})

test('the ESLint rule has an allowlist of values, compared without case', () => {
  assert.deepEqual(lint(['#FFFFFF', '#000000'], { allow: ['#ffffff'] }), ['#000000'])
})

test('brandLiterals() is a flat-config block that names the rule and skips test files', () => {
  const block = brandLiterals({ files: ['web/**/*.js'], ignores: ['web/palette.js'], allow: ['#fff'], level: 'warn' })
  assert.deepEqual(block.rules['brand/no-color-literals'], ['warn', { allow: ['#fff'] }])
  assert.equal(block.plugins.brand.rules['no-color-literals'], noColorLiterals)
  assert.deepEqual(block.files, ['web/**/*.js'])
  assert.deepEqual(block.ignores, [...defaultIgnores, 'web/palette.js'])
  assert.equal(brandLiterals().rules['brand/no-color-literals'][0], 'error')
})

// ---------------------------------------------------------------- Stylelint, and the package

test('the Stylelint config forbids hex, named colors and the color functions', () => {
  assert.equal(stylelint.rules['color-no-hex'], true)
  assert.equal(stylelint.rules['color-named'], 'never')
  for (const fn of ['rgb', 'rgba', 'hsl', 'hsla', 'oklch']) assert.ok(stylelint.rules['function-disallowed-list'].includes(fn), fn)
})

test('@seferdesign/brand exports and ships the lint files, with no dependency of their own', () => {
  assert.equal(brand.exports['./eslint'], './eslint.js')
  assert.equal(brand.exports['./stylelint'], './stylelint.js')
  for (const file of ['eslint.js', 'stylelint.js', 'bin']) assert.ok(brand.files.includes(file), `${file} is packed`)
  for (const file of ['eslint.js', 'stylelint.js']) assert.ok(existsSync(join(root, 'packages/npm', file)))
  assert.deepEqual(Object.keys(brand.dependencies ?? {}), [], 'the rule takes ESLint from the app')
})

test('plain white and black are literals, a font weight named black is not', () => {
  for (const line of ['.foregroundStyle(.white)', '.shadow(color: .black.opacity(0.2))', 'Color.white', 'layer.backgroundColor = NSColor.black.cgColor', 'on ? .white : theme.foreground'])
    assert.ok(RULES.apple.counts.colors(line), line)
  for (const line of ['.fontWeight(.black)', 'Font.system(.body, weight: .black)', 'theme.scrim.opacity(0.4)', 'enum Ink { case black, white }'])
    assert.ok(!RULES.apple.counts.colors(line), line)
  assert.deepEqual(colorLiterals('bg-black/50 hover:text-white'), ['bg-black', 'text-white'])
})

test('a system font at a written size is counted; a computed one and a text style are not', () => {
  for (const line of ['.font(.system(size: 13))', 'NSFont.systemFont(ofSize: 11, weight: .medium)', '.monospacedSystemFont(ofSize: 12, weight: .regular)'])
    assert.ok(RULES.apple.counts['system fonts'](line), line)
  for (const line of ['.font(.system(size: side * 0.5))', '.font(.system(.body))', 'BrandFont.body'])
    assert.ok(!RULES.apple.counts['system fonts'](line), line)
})
