#!/usr/bin/env node
// `brand`: writes what an Apple app needs from the brand and a package cannot carry. See `brand --help`.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { parseArgs } from 'node:util'
import { execFileSync } from 'node:child_process'
import { tokens, parseIconList, lucideCatalog, accentColorset, iconsFolder } from './lib.mjs'

const HELP = `Usage:
  brand lucide <icons.txt> --out <catalog folder> [--lucide-version <x.y.z>] [--source <dir>]
      Builds the Lucide asset catalog an Apple app draws with Lucide("<name>"): one image set "lucide-<name>" per icon in the list.
      <icons.txt> is the app's own list: Lucide names separated by spaces or lines, "#" for a comment. "plus-bold" is "plus" with a stroke
      of 3, "search-medium" 2.5, "heart-filled" filled in. --out is the catalog's folder (PM/Assets.xcassets/Lucide); image sets that
      are not in the list are removed from it. The icons come from lucide-static ${tokens.icons.staticVersion} (npm pack), or from --source,
      a folder of Lucide SVGs or an unpacked lucide-static.
  brand accent <app> --out <Assets.xcassets>
      Writes <Assets.xcassets>/AccentColor.colorset from the app's theme (its "primary", light and dark): what the Mac takes its system
      accent and text caret from. <app> is its name in the brand tokens (pm, doors, ...); an app with no theme yet gets the base's ink.
`

function fail(message) { console.error(message); process.exit(1) }

/** Writes `files` under `dir`, only where the text changed. Returns how many it wrote. */
function write(dir, files) {
  let wrote = 0
  for (const [rel, text] of Object.entries(files)) {
    const path = join(dir, rel)
    if (existsSync(path) && readFileSync(path, 'utf8') === text) continue
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
    wrote++
  }
  return wrote
}

function lucideSource(o) {
  if (o.source) {
    if (!existsSync(o.source) || !statSync(o.source).isDirectory()) fail(`--source ${o.source} is not a folder`)
    return iconsFolder(resolve(o.source))
  }
  const version = o['lucide-version'] ?? tokens.icons.staticVersion
  const folder = mkdtempSync(join(tmpdir(), 'lucide-'))
  try {
    execFileSync('npm', ['pack', `lucide-static@${version}`, '--silent', '--pack-destination', folder], { cwd: folder, stdio: ['ignore', 'pipe', 'inherit'] })
    const tgz = readdirSync(folder).find((f) => f.endsWith('.tgz'))
    execFileSync('tar', ['-xzf', join(folder, tgz), '-C', folder])
  } catch (e) {
    fail(`Could not fetch lucide-static@${version} with npm: ${e.message}`)
  }
  return join(folder, 'package', 'icons')
}

function lucide(positionals, o) {
  const [list] = positionals
  if (!list || !o.out) fail(HELP)
  if (!existsSync(list)) fail(`No icon list at ${list}`)
  let names
  try { names = parseIconList(readFileSync(list, 'utf8')) } catch (e) { fail(e.message) }
  if (!names.length) fail(`${list} names no icons`)
  const icons = lucideSource(o)
  const read = (file) => (existsSync(join(icons, `${file}.svg`)) ? readFileSync(join(icons, `${file}.svg`), 'utf8') : null)
  let files
  try { files = lucideCatalog(names, read) } catch (e) { fail(e.message) }
  const out = resolve(o.out)
  const wrote = write(out, files)
  let removed = 0
  const wanted = new Set(Object.keys(files).map((f) => f.split('/')[0]))
  if (existsSync(out)) {
    for (const entry of readdirSync(out, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.endsWith('.imageset') && !wanted.has(entry.name)) { rmSync(join(out, entry.name), { recursive: true }); removed++ }
    }
  }
  console.log(`${names.length} icons in ${o.out} (${wrote} files written, ${removed} icons removed)`)
}

function accent([app], o) {
  if (!app || !o.out) fail(HELP)
  let files
  try { files = accentColorset(app) } catch (e) { fail(e.message) }
  const wrote = write(resolve(o.out), files)
  console.log(`AccentColor.colorset for ${app} in ${o.out}${wrote ? '' : ' (already current)'}`)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, source: { type: 'string' }, 'lucide-version': { type: 'string' }, help: { type: 'boolean', short: 'h' } },
})
const [command, ...rest] = positionals
if (values.help || !command) { console.log(HELP); process.exit(command || values.help ? 0 : 2) }
if (command === 'lucide') lucide(rest, values)
else if (command === 'accent') accent(rest, values)
else fail(`Unknown command "${command}"\n\n${HELP}`)
