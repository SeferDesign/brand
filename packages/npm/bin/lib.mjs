// What the `brand` command writes for an Apple app: the Lucide asset catalog and AccentColor.colorset. Pure functions that return
// { relative path: file text }, so the command and the tests share them; brand.mjs does the writing.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export const tokens = JSON.parse(readFileSync(new URL('../dist/tokens.json', import.meta.url), 'utf8'))

const json = (value) => JSON.stringify(value, null, 2) + '\n'
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
/** Variants the catalog can draw from one Lucide icon: "-filled" is filled in, "-bold" a stroke of 3, "-medium" a stroke of 2.5. */
const VARIANTS = { '-filled': {}, '-bold': { stroke: '3' }, '-medium': { stroke: '2.5' } }

/** The icon names in an app's list: separated by spaces or lines, `#` starts a comment. Order is kept, repeats are dropped. */
export function parseIconList(text) {
  const names = text.split('\n').flatMap((line) => line.replace(/#.*/, '').split(/\s+/)).filter(Boolean)
  const bad = names.filter((n) => !NAME.test(n))
  if (bad.length) throw new Error(`Not an icon name (use a Lucide name such as "calendar-check"): ${bad.join(', ')}`)
  return [...new Set(names)]
}

/** The icon as a plain SVG the asset compiler can draw: black, 16 pt, the color left to the view that uses it. */
export function drawing(svg, { filled = false, stroke = null } = {}) {
  svg = svg.replaceAll('currentColor', '#000000').replace(/<!--[\s\S]*?-->\s*/g, '')
  svg = svg.replace(/\bwidth="24"/, 'width="16"').replace(/\bheight="24"/, 'height="16"')
  if (filled) svg = svg.replace('fill="none"', 'fill="#000000"')
  if (stroke) svg = svg.replace('stroke-width="2"', `stroke-width="${stroke}"`)
  return svg.trim() + '\n'
}

/** The Lucide icon an entry draws, and how: "plus-bold" is "plus" with a heavier stroke. An icon whose own name ends like a variant wins. */
export function resolveIcon(name, has) {
  if (has(name)) return { file: name, filled: false, stroke: null }
  for (const [suffix, how] of Object.entries(VARIANTS)) {
    if (name.endsWith(suffix) && has(name.slice(0, -suffix.length))) {
      return { file: name.slice(0, -suffix.length), filled: suffix === '-filled', stroke: how.stroke ?? null }
    }
  }
  return null
}

/**
 * The files of a Lucide asset catalog folder: one image set per icon, called "lucide-<name>" (what `Lucide("<name>")` draws), vector, template.
 * `read(file)` returns the text of Lucide's `<file>.svg`, or null when there is no such icon.
 */
export function lucideCatalog(names, read) {
  const files = { 'Contents.json': json({ info: { author: 'xcode', version: 1 }, properties: { 'provides-namespace': false } }) }
  const missing = []
  for (const name of names) {
    const icon = resolveIcon(name, (f) => read(f) != null)
    if (!icon) { missing.push(name); continue }
    const folder = `lucide-${name}.imageset`
    files[`${folder}/${name}.svg`] = drawing(read(icon.file), icon)
    files[`${folder}/Contents.json`] = json({
      images: [{ filename: `${name}.svg`, idiom: 'universal' }],
      info: { author: 'xcode', version: 1 },
      properties: { 'preserves-vector-representation': true, 'template-rendering-intent': 'template' },
    })
  }
  if (missing.length) throw new Error(`No Lucide icon called ${missing.join(', ')}`)
  return files
}

const HEX = /^#([0-9a-f]{6})$/i
const component = (hex, shift) => (((parseInt(HEX.exec(hex)[1], 16) >> shift) & 255) / 255).toFixed(3)
const srgb = (hex) => {
  if (!HEX.test(hex)) throw new Error(`Not a #rrggbb color: ${hex}`)
  return { 'color-space': 'srgb', components: { alpha: '1.000', blue: component(hex, 0), green: component(hex, 8), red: component(hex, 16) } }
}

/** The theme an app draws with: its own, or the base until it has one. */
export function themeOf(app) {
  const entry = tokens.apps[app]
  if (!entry) throw new Error(`No app "${app}" (have ${Object.keys(tokens.apps).join(', ')})`)
  return entry.theme ?? 'base'
}

/** AccentColor.colorset for an app: its `primary`, in light and dark. The Mac takes the system accent and the text caret from it. */
export function accentColorset(app) {
  const { light, dark } = tokens.themes[themeOf(app)]
  return {
    'AccentColor.colorset/Contents.json': json({
      colors: [
        { color: srgb(light.primary), idiom: 'universal' },
        { appearances: [{ appearance: 'luminosity', value: 'dark' }], color: srgb(dark.primary), idiom: 'universal' },
      ],
      info: { author: 'xcode', version: 1 },
    }),
  }
}

/** Lucide's svg folder in a folder that is `lucide-static` or holds its icons directly. */
export function iconsFolder(dir) {
  return existsSync(join(dir, 'icons')) ? join(dir, 'icons') : dir
}
