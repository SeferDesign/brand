// Reads tokens/tokens.json and works out each theme. Shared by the build and the tests.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const source = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8'))


const COLOR = /^(?:#([0-9a-f]{6})|rgb\((\d{1,3}) (\d{1,3}) (\d{1,3}) \/ ([\d.]+)%\))$/i

/** "#0f766e" or "rgb(0 0 0 / 4.5%)" as numbers. */
export function parseColor(value) {
  const m = COLOR.exec(value)
  if (!m) throw new Error(`Not a color: ${JSON.stringify(value)} (use #rrggbb or rgb(r g b / a%))`)
  if (m[1]) {
    const n = parseInt(m[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }
  }
  return { r: +m[2], g: +m[3], b: +m[4], a: +m[5] / 100 }
}

export const roleNames = Object.keys(source.roles).filter((k) => !k.startsWith('$'))
export const appNames = Object.keys(source.apps).filter((k) => !k.startsWith('$'))
export const themedApps = appNames.filter((a) => source.apps[a].theme)

for (const [name, role] of Object.entries(source.roles)) {
  if (name.startsWith('$')) continue
  for (const mode of ['light', 'dark']) parseColor(role[mode])
}
for (const app of themedApps) {
  for (const [name, pair] of Object.entries(source.apps[app].theme)) {
    if (!roleNames.includes(name)) throw new Error(`apps.${app}.theme: "${name}" is not a role`)
    for (const mode of ['light', 'dark']) parseColor(pair[mode])
  }
}
for (const hex of [...Object.values(source.company.color), ...appNames.map((a) => source.apps[a].icon)]) parseColor(hex)

/** The colors of a theme in one mode: the base roles, then what the app changes. */
function resolve(app) {
  const out = { light: {}, dark: {} }
  for (const role of roleNames) {
    const over = app && source.apps[app].theme?.[role]
    for (const mode of ['light', 'dark']) out[mode][role] = (over || source.roles[role])[mode]
  }
  return out
}

export const themes = { base: resolve(null), ...Object.fromEntries(themedApps.map((a) => [a, resolve(a)])) }
export const themeNames = Object.keys(themes)


export const icons = source.icons
