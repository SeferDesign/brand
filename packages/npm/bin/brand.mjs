#!/usr/bin/env node
// `brand`: brings an app onto the brand package (`adopt`), writes what an Apple app needs from it and a package cannot carry (`lucide`, `accent`),
// and checks an app's source for literals (`literals`). See `brand --help`.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { parseArgs } from 'node:util'
import { execFileSync } from 'node:child_process'
import { tokens, parseIconList, lucideCatalog, accentColorset, iconsFolder } from './lib.mjs'
import { adopt, nextSteps } from './adopt.mjs'
import { KINDS, findLiterals, tally, compareToBaseline, lowerBaseline } from './literals.mjs'

const HELP = `Usage:
  brand adopt <app> [dir] [--ui] [--only web|apple] [--target <name>]... [--from <npm spec>]... [--no-install] [--dry-run]
      Brings the app in [dir] (default: the current folder) onto the brand package: the mechanical part, in one command. <app> is its name in
      the brand tokens (pm, doors, ...). It finds the app's clients itself and, for a Tailwind v4 web app, installs ${'@seferdesign/brand'} and adds
      the @import lines to its CSS; for an Xcode project, adds the Swift package, links SeferBrand to the application targets, adds
      "import SeferBrand" to the files that use its symbols and .brandTheme(.<app>) to each scene's root view; and gives AGENTS.md the "Brand and
      style" section. --ui also takes the shared controls (@seferdesign/ui, SeferUI). --target names the Xcode targets to link (default: every
      application target; a widget or share extension is named here). --from installs those npm specs (a release tarball) instead of the
      release; --no-install leaves npm alone; --dry-run changes nothing. It never commits and does nothing twice: run it again and it says what
      is already there. What it leaves (the app's own colors, icons and controls) is listed at the end.
  brand lucide <icons.txt> --out <catalog folder> [--lucide-version <x.y.z>] [--source <dir>]
      Builds the Lucide asset catalog an Apple app draws with Lucide("<name>"): one image set "lucide-<name>" per icon in the list.
      <icons.txt> is the app's own list: Lucide names separated by spaces or lines, "#" for a comment. "plus-bold" is "plus" with a stroke
      of 3, "search-medium" 2.5, "heart-filled" filled in. --out is the catalog's folder (PM/Assets.xcassets/Lucide); its "lucide-" image
      sets that are not in the list are removed from it. The icons come from lucide-static ${tokens.icons.staticVersion} (npm pack), or from --source,
      a folder of Lucide SVGs or an unpacked lucide-static.
  brand accent <app> --out <Assets.xcassets>
      Writes <Assets.xcassets>/AccentColor.colorset from the app's theme (its "primary", light and dark): what the Mac takes its system
      accent and text caret from. <app> is its name in the brand tokens (pm, doors, ...); an app with no theme yet gets the base's ink.
  brand literals [dir] [--kind web|apple] [--baseline <file>] [--update] [--list]
      The check for an app's CI: counts the colors written as values (hex, rgb(), Color(red:), 0xRRGGBB) and the icons from other sets (SF
      Symbols, react-icons, ...) in the tracked source under [dir] (default: the current folder), and fails when a count is above its
      baseline. --kind is "web" or "apple" (guessed from package.json or an Xcode project / Package.swift). The baseline is a JSON file
      (default: <dir>/.brand-literals.json, none = zero is allowed): {"colors": 3}. --update writes it, lowering a number that went down
      and never raising one; --list shows every literal. A line with "brand-allow" in a comment on it or just above stays out of the
      count, for a color that is data (a client's color). Where the numbers come from: guidelines/code.md.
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
      if (entry.isDirectory() && entry.name.startsWith('lucide-') && entry.name.endsWith('.imageset') && !wanted.has(entry.name)) { rmSync(join(out, entry.name), { recursive: true }); removed++ }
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

function guessKind(dir) {
  const has = (test) => existsSync(dir) && readdirSync(dir).some(test)
  const apple = has((f) => f.endsWith('.xcodeproj') || f === 'Package.swift')
  const web = has((f) => f === 'package.json')
  return apple && !web ? 'apple' : web && !apple ? 'web' : null
}

function literals([dirArg = '.'], o) {
  const dir = resolve(dirArg)
  if (!existsSync(dir) || !statSync(dir).isDirectory()) fail(`${dirArg} is not a folder`)
  const kind = o.kind ?? guessKind(dir)
  if (!kind) fail(`Cannot tell if ${dirArg} is a web or an Apple app: pass --kind ${KINDS.join(' or ')}`)
  if (!KINDS.includes(kind)) fail(`--kind is ${KINDS.join(' or ')}, not "${kind}"`)
  const file = resolve(o.baseline ?? join(dir, '.brand-literals.json'))
  let baseline = {}
  if (existsSync(file)) {
    try { baseline = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { fail(`${file} is not JSON: ${e.message}`) }
  } else if (o.baseline && !o.update) fail(`No baseline at ${o.baseline}`)

  let found
  try { found = findLiterals(dir, kind) } catch (e) { fail(e.message) }
  const counts = tally(found, kind)
  const { rows, over } = compareToBaseline(counts, baseline)

  console.log(`brand literals (${kind}, ${dirArg})`)
  for (const r of rows) console.log(`  ${r.category.padEnd(16)} ${String(r.count).padStart(4)}   baseline ${String(r.allowed).padStart(3)}   ${r.status === 'over' ? `OVER by ${r.count - r.allowed}` : r.status === 'under' ? `under: lower the baseline (brand literals --update)` : 'ok'}`)
  const shown = o.list ? found : found.filter((f) => over.some((r) => r.category === f.category)).slice(0, 40)
  if (shown.length) {
    console.log(o.list ? '' : '\nWhere (a role replaces a color, Lucide an icon: guidelines/design.md, icons.md; a color that is data gets "brand-allow" in a comment):')
    for (const f of shown) console.log(`  ${f.file}:${f.line}  [${f.category}]  ${f.text}`)
  }
  // --update lowers the baseline to the counts (and starts it, where there is none); a number above an existing baseline is not raised.
  const next = o.update ? lowerBaseline(counts, baseline) : baseline
  if (o.update) {
    writeFileSync(file, JSON.stringify(next, null, 2) + '\n')
    console.log(`\nBaseline written to ${file}`)
  }
  const failed = o.update ? compareToBaseline(counts, next).over : over
  if (failed.length) {
    console.log(`\nFAILED: ${failed.map((r) => `${r.category} ${r.count} > ${r.allowed}`).join(', ')}. A new literal is a bug: use a role or a Lucide icon; the baseline only goes down.`)
    process.exit(1)
  }
}

function adoptCommand([app, dir = '.'], o) {
  if (!app) fail(HELP)
  if (o.only && !['web', 'apple'].includes(o.only)) fail('--only is web or apple')
  let result
  try {
    result = adopt(app, dir, { ui: o.ui, only: o.only, targets: o.target?.flatMap((t) => t.split(',')), from: o.from, install: !o['no-install'], dryRun: o['dry-run'] })
  } catch (e) { fail(e.message) }
  const marks = { done: '+', already: '=', skip: '-', manual: '>' }
  console.log(`\nbrand adopt ${app}${o['dry-run'] ? ' (dry run: nothing changed)' : ''}`)
  for (const { tag, text } of result.lines) console.log(`  ${marks[tag] ?? ' '} ${text}`)
  if (result.problems.length) {
    console.log('\nNeeds a person:')
    for (const p of result.problems) console.log(`  ! ${p}`)
  }
  console.log('\nNext, by hand:')
  nextSteps(app).forEach((s, i) => console.log(`  ${i + 1}. ${s}`))
  if (result.problems.length) process.exit(1)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ui: { type: 'boolean' }, only: { type: 'string' }, target: { type: 'string', multiple: true }, from: { type: 'string', multiple: true },
    'no-install': { type: 'boolean' }, 'dry-run': { type: 'boolean' },
    out: { type: 'string' }, source: { type: 'string' }, 'lucide-version': { type: 'string' }, help: { type: 'boolean', short: 'h' },
    kind: { type: 'string' }, baseline: { type: 'string' }, update: { type: 'boolean' }, list: { type: 'boolean' },
  },
})
const [command, ...rest] = positionals
if (values.help || !command) { console.log(HELP); process.exit(command || values.help ? 0 : 2) }
if (command === 'adopt') adoptCommand(rest, values)
else if (command === 'lucide') lucide(rest, values)
else if (command === 'accent') accent(rest, values)
else if (command === 'literals') literals(rest, values)
else fail(`Unknown command "${command}"\n\n${HELP}`)
