import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseColor, roleNames, themes, themeNames, source, root } from '../scripts/tokens.mjs'

const luminance = ({ r, g, b }) => {
  const [R, G, B] = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}
/** WCAG contrast of text on a ground; `over` is what a translucent ground sits on. */
const contrast = (fg, bg) => {
  const [a, b] = [luminance(parseColor(fg)), luminance(parseColor(bg))].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

// Text pairs that must be readable (WCAG AA, 4.5:1), in every theme and both modes.
const TEXT = [
  ['foreground', 'background'], ['card-foreground', 'card'], ['popover-foreground', 'popover'],
  ['primary-foreground', 'primary'], ['secondary-foreground', 'secondary'], ['accent-foreground', 'accent'],
  ['muted-foreground', 'background'], ['muted-foreground', 'muted'],
  ['sidebar-foreground', 'sidebar'], ['sidebar-primary-foreground', 'sidebar-primary'], ['sidebar-accent-foreground', 'sidebar-accent'],
  ['success', 'success-soft'], ['warning', 'warning-soft'], ['info', 'info-soft'], ['danger', 'danger-soft'],
  ['danger', 'background'], ['success', 'background'], ['info', 'background'],
]

// pm's amber text on its amber wash is 4.40:1 in light mode, just under AA. It is pm's value as shipped, kept so adopting this package changes nothing;
// darkening `warning` to about #956300 clears it. Remove this entry when that is decided.
const KNOWN = { 'warning on warning-soft (light)': 4.4 }

for (const name of themeNames) {
  for (const mode of ['light', 'dark']) {
    test(`${name} ${mode}: text is readable`, () => {
      const t = themes[name][mode]
      const bad = TEXT.map(([fg, bg]) => [fg, bg, contrast(t[fg], t[bg])])
        .filter(([fg, bg, c]) => c < (KNOWN[`${fg} on ${bg} (${mode})`] ?? 4.5) - 0.005)
      assert.deepEqual(bad.map(([fg, bg, c]) => `${fg} on ${bg} is ${c.toFixed(2)}:1`), [])
    })
  }
}

test('every theme has every role in light and dark', () => {
  for (const name of themeNames) for (const mode of ['light', 'dark']) assert.deepEqual(Object.keys(themes[name][mode]), roleNames)
})

test('an app theme changes only the roles it lists', () => {
  for (const [app, def] of Object.entries(source.apps)) {
    if (app.startsWith('$') || !def.theme) continue
    for (const role of roleNames) {
      if (role in def.theme) continue
      assert.deepEqual(themes[app].light[role], themes.base.light[role], `${app}.${role} light`)
      assert.deepEqual(themes[app].dark[role], themes.base.dark[role], `${app}.${role} dark`)
    }
  }
})

test('pm keeps the teal it has always had', () => {
  assert.equal(themes.pm.light.primary, '#0f766e')
  assert.equal(themes.pm.dark.primary, '#3ccfba')
})

test('every app icon color is in the icon the repo ships', () => {
  for (const [app, def] of Object.entries(source.apps)) {
    if (app.startsWith('$')) continue
    const svg = readFileSync(join(root, `images/icons/${app}-light.svg`), 'utf8').toLowerCase()
    assert.ok(svg.includes(`fill="${def.icon}"`), `${app}: ${def.icon} is not in ${app}-light.svg`)
  }
})

test('the sun is the company amber in both places', () => {
  assert.equal(source.company.color.sun, '#d98e1f')
  assert.equal(themes.base.light['in-progress'], source.company.color.sun)
})

// ---- icons, Doop, Figma

import { existsSync } from 'node:fs'
import { icons } from '../scripts/tokens.mjs'

test('the package names Lucide and carries no icons', () => {
  assert.equal(icons.set, 'lucide')
  assert.equal('names' in icons, false)
  assert.equal(existsSync(join(root, 'packages/npm/dist/icons')), false)
})

test('Doop batches fit one create_tokens call and name every role', () => {
  for (const name of themeNames) {
    const batch = JSON.parse(readFileSync(join(root, `packages/doop/${name}.json`), 'utf8'))
    assert.ok(batch.tokens.length <= 200)
    const names = batch.tokens.map((t) => t.name)
    assert.equal(new Set(names).size, names.length, 'token names are unique')
    for (const role of roleNames) assert.ok(names.includes(`--color-${role}`), role)
    assert.equal(batch.tokens.find((t) => t.name === '--color-primary').themes.dark, themes[name].dark.primary)
  }
  assert.ok(readFileSync(join(root, 'packages/doop/guidelines.md'), 'utf8').length <= 24000)
})

test('the Figma script parses and fits one use_figma call', async () => {
  const text = readFileSync(join(root, 'packages/figma/sync.js'), 'utf8')
  assert.ok(text.length < 50000, `${text.length} characters; use_figma takes 50,000`)
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor
  assert.doesNotThrow(() => new AsyncFunction('figma', text))
})
