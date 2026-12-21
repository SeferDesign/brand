// The web's light / dark / system choice: the cookie logic and the preview helper every app's theme switch shares (@seferdesign/brand), and
// that @seferdesign/ui's ThemeSwitch is built from them. The switch itself is checked by eye.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root, roleNames } from '../scripts/tokens.mjs'
import { themeCookie, themeOf, themeAttribute, themeCookieValue, themeOptions, themeSample, colors } from '../packages/npm/dist/index.js'

test('the system is the default theme; only light and dark are forced', () => {
  assert.equal(themeOf(undefined), 'system')
  assert.equal(themeOf(null), 'system')
  assert.equal(themeOf(''), 'system')
  assert.equal(themeOf('purple'), 'system')
  assert.equal(themeOf('light'), 'light')
  assert.equal(themeOf('dark'), 'dark')
  assert.deepEqual(themeOptions.map(([value]) => value), ['light', 'dark', 'system'])
})

test('<html> has data-theme for a forced theme and none for the system', () => {
  assert.equal(themeAttribute('light'), 'light')
  assert.equal(themeAttribute('dark'), 'dark')
  assert.equal(themeAttribute('system'), undefined)
  assert.equal(themeAttribute(undefined), undefined)
  assert.equal(themeAttribute('purple'), undefined)
})

test('an app\'s cookie is named for the app; pm keeps the name it has always had', () => {
  assert.equal(themeCookie('pm'), 'pm_theme')
  assert.equal(themeCookie('github-actions'), 'github_actions_theme')
})

test('a choice is kept for a year, and the system\'s is forgotten', () => {
  assert.equal(themeCookieValue('pm', 'dark'), 'pm_theme=dark; path=/; max-age=31536000; samesite=lax')
  assert.equal(themeCookieValue('pm', 'light'), 'pm_theme=light; path=/; max-age=31536000; samesite=lax')
  assert.equal(themeCookieValue('pm', 'system'), 'pm_theme=; path=/; max-age=0; samesite=lax')
  assert.equal(themeCookieValue('pm', 'whatever'), 'pm_theme=; path=/; max-age=0; samesite=lax', 'anything else is the system')
})

test('a sample is a theme\'s own roles in one mode, as CSS variables', () => {
  for (const theme of ['base', 'pm', 'biz']) {
    for (const mode of ['light', 'dark']) {
      const style = themeSample(mode, theme)
      assert.equal(style.colorScheme, mode)
      assert.deepEqual(Object.keys(style).filter((k) => k !== 'colorScheme'), roleNames.map((r) => `--${r}`))
      for (const [role, value] of Object.entries(colors(theme, mode))) assert.equal(style[`--${role}`], value)
    }
  }
  assert.notEqual(themeSample('light', 'pm')['--primary'], themeSample('dark', 'pm')['--primary'])
  assert.equal(themeSample('dark')['--primary'], colors('base', 'dark').primary, 'the base theme when none is named')
  assert.throws(() => themeSample('sepia', 'pm'), /light.*dark/)
  assert.throws(() => themeSample('dark', 'nope'), /No theme/)
})

test('ThemeSwitch is built from the brand\'s cookie logic, not a copy of it', () => {
  const text = readFileSync(join(root, 'packages/ui/src/ThemeSwitch.jsx'), 'utf8')
  assert.match(text, /from '@seferdesign\/brand'/)
  for (const name of ['themeCookieValue', 'themeAttribute', 'themeOf', 'themeOptions', 'themeSample']) assert.match(text, new RegExp(`\\b${name}\\b`))
  assert.match(text, /role="radiogroup"/)
  assert.match(text, /aria-checked/)
  assert.match(readFileSync(join(root, 'packages/ui/src/index.js'), 'utf8'), /ThemeSwitch/)
})
