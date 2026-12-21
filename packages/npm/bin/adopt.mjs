// `brand adopt <app>`: the mechanical part of bringing an app onto the brand package, so a new app adopts it with one command and a review.
// It finds the app's clients itself (a Tailwind v4 web app, an Xcode project) and does, for each:
//   web    the npm dependency, and the `@import` lines in the app's CSS
//   apple  the Swift package reference in the .pbxproj and the products linked to the app target, `import SeferBrand` where its symbols
//          are used, and `.brandTheme(.<app>)` on the root view of each scene
//   both   the "Brand and style" section of AGENTS.md
// It changes only the app's own files, never commits, and does nothing twice: run it again and it reports what is already there.
// What it leaves (replacing the app's own colors, controls and icons with roles and shared ones) is judgment, and is listed at the end.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { tokens } from './lib.mjs'
import { addBrandPackage, targetsOf, xcodeRef } from './xcode.mjs'
import { mask, usesSymbol, addImport, addBrandTheme } from './swift.mjs'

const own = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const symbols = JSON.parse(readFileSync(new URL('../dist/swift-symbols.json', import.meta.url), 'utf8'))
export const BRAND = '@seferdesign/brand'
export const UI = '@seferdesign/ui'

const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
/** The name of an app's theme in Swift: `BrandTheme.githubActions`. */
export const swiftName = camel

// ---------------------------------------------------------------- finding things

const SKIP = new Set(['node_modules', 'build', 'dist', 'out', 'coverage', 'Pods', 'Carthage', 'DerivedData', 'SourcePackages', 'vendor'])
const skipDir = (name) => name.startsWith('.') || SKIP.has(name)

/** Files under `dir` (depth `depth` at most) that `want` accepts; `enter` says whether to look inside a folder. */
function find(dir, want, { depth = 5, enter = () => true } = {}) {
  const found = []
  const walk = (d, level) => {
    let entries
    try { entries = readdirSync(d, { withFileTypes: true }) } catch { return }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(d, e.name)
      if (e.isDirectory()) { if (level < depth && !skipDir(e.name) && enter(path, e.name)) walk(path, level + 1) }
      else if (e.isFile() && want(path, e.name)) found.push(path)
    }
  }
  walk(dir, 0)
  return found
}

const TAILWIND = /^@import\s+(["'])tailwindcss(?:\/[^"']*)?\1[^;\n]*;[ \t]*\r?$/m
/** The CSS files that start a Tailwind v4 stylesheet: where the brand's imports go. */
export const cssEntries = (dir) => find(dir, (p, name) => name.endsWith('.css') && TAILWIND.test(readFileSync(p, 'utf8')))

/** The Xcode projects under `dir` (they are folders, so they are not walked into). */
export function xcodeProjects(dir) {
  const found = []
  const walk = (d, level) => {
    let entries
    try { entries = readdirSync(d, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      if (!e.isDirectory() || skipDir(e.name)) continue
      const path = join(d, e.name)
      if (e.name.endsWith('.xcodeproj')) { if (existsSync(join(path, 'project.pbxproj'))) found.push(path) } else if (level < 4) walk(path, level + 1)
    }
  }
  walk(dir, 0)
  return found
}

/** The Swift files of an app's sources: not its tests (a test target links what it needs), not a local package (its own manifest says). */
export function swiftFiles(dir) {
  return find(dir, (p, name) => name.endsWith('.swift'), {
    depth: 8,
    enter: (path, name) => !/tests?$/i.test(name) && !existsSync(join(path, 'Package.swift')),
  })
}

const nearestPackage = (file, stop) => {
  for (let d = dirname(file); ; d = dirname(d)) {
    if (existsSync(join(d, 'package.json'))) return d
    if (d === stop || d === dirname(d)) return null
  }
}

// ---------------------------------------------------------------- CSS

const quoted = (spec) => `@import "${spec}";`
const importOf = (spec) => new RegExp(`^@import\\s+(["'])${spec.replace(/[/@.-]/g, '\\$&')}\\1\\s*;[ \\t]*\\r?$`, 'm')
const BRAND_THEME_IMPORT = /^@import\s+(["'])@seferdesign\/brand\/css(?:\/([\w-]+))?\1\s*;[ \t]*\r?$/m

/**
 * A stylesheet with the brand's imports: the theme and the Tailwind roles (and the controls' CSS, with `ui`), after its `@import "tailwindcss"`.
 * An import of another theme is changed to this one. Returns `{ css, added: [lines], changed: "was ..." | null }`.
 */
export function addBrandImports(css, { theme, ui = false }) {
  const eol = css.includes('\r\n') ? '\r\n' : '\n'
  const wanted = [[`@seferdesign/brand/css/${theme}`, 'theme'], ['@seferdesign/brand/tailwind', 'tailwind'], ...(ui ? [[`${UI}/css`, 'ui']] : [])]
  let out = css
  let changed = null
  const existing = BRAND_THEME_IMPORT.exec(out)
  if (existing && (existing[2] ?? '') !== theme) {
    changed = `${existing[0].replace(/\r$/, '')} became ${quoted(wanted[0][0])}`
    out = out.replace(existing[0], quoted(wanted[0][0]) + (existing[0].endsWith('\r') ? '\r' : ''))
  }
  const added = wanted.filter(([spec]) => !importOf(spec).test(out)).map(([spec]) => quoted(spec))
  if (added.length) {
    // after the last of the stylesheet's own imports of tailwindcss and of the brand, so the order reads tailwindcss, theme, roles
    const anchors = [...out.matchAll(new RegExp(TAILWIND.source, 'gm')), ...out.matchAll(new RegExp(`^@import\\s+(["'])@seferdesign/[^;\\n]*;[ \\t]*\\r?$`, 'gm'))]
    if (!anchors.length) return { css, added: [], changed: null, problem: 'no @import "tailwindcss" to put them after' }
    const last = anchors.reduce((a, b) => (b.index > a.index ? b : a))
    const at = last.index + last[0].replace(/\r$/, '').length
    out = out.slice(0, at) + eol + added.join(eol) + out.slice(at)
  }
  return { css: out, added, changed }
}

// ---------------------------------------------------------------- AGENTS.md

/** The "Brand and style" section every app's AGENTS.md carries: the one in guidelines/README.md, so there is one version of it. */
export function agentsSnippet() {
  for (const path of ['../guidelines/README.md', '../../../guidelines/README.md']) {
    const file = new URL(path, import.meta.url)
    if (!existsSync(file)) continue
    const m = /## Using them[\s\S]*?```md\n([\s\S]*?)```/.exec(readFileSync(file, 'utf8'))
    if (m) return m[1].trimEnd() + '\n'
  }
  throw new Error('Cannot find the AGENTS.md snippet in guidelines/README.md.')
}

export const mentionsBrand = (text) => /SeferDesign\/brand|@seferdesign\/brand/i.test(text)

// ---------------------------------------------------------------- the npm side

const npmRange = (pkg, name) => pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? pkg.peerDependencies?.[name] ?? null

const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, stdio: 'inherit' })

// ---------------------------------------------------------------- adopting

/**
 * Adopts the brand for `app` in the project at `dir`. `o`: `ui` (also the shared controls), `only` ("web" or "apple"), `targets` (Xcode target
 * names, instead of every application target), `from` (npm specs to install instead of the release, e.g. a tarball), `install` (false: do not
 * run npm), `dryRun` (change nothing). Returns `{ lines, problems }`: what was done, and what could not be.
 */
export function adopt(app, dir, o = {}) {
  const lines = []
  const problems = []
  const say = (tag, text) => lines.push({ tag, text })
  const root = resolve(dir)
  const rel = (p) => relative(root, p) || '.'

  const entry = tokens.apps[app]
  if (!entry) throw new Error(`There is no app "${app}" in the brand tokens (have ${Object.keys(tokens.apps).join(', ')}). A new app is added there first: guidelines/brand.md, "A new app".`)
  if (!entry.theme) throw new Error(`"${app}" has no theme in the brand tokens yet, so there is no accent to adopt. Add apps.${app}.theme (guidelines/brand.md, "A new app"), release, and run this again.`)
  if (!existsSync(root) || !statSync(root).isDirectory()) throw new Error(`${dir} is not a folder.`)
  const version = o.version ?? own.version
  const write = (file, text) => { if (!o.dryRun) writeFileSync(file, text) }
  const added = o.dryRun ? 'would add' : 'added'

  const wantWeb = o.only !== 'apple'
  const wantApple = o.only !== 'web'

  // ---- web
  if (wantWeb) {
    const entries = cssEntries(root)
    const byPackage = new Map()
    for (const file of entries) {
      const pkgDir = nearestPackage(file, root)
      if (!pkgDir) { problems.push(`${rel(file)} has no package.json above it: add the dependency by hand`); continue }
      byPackage.set(pkgDir, [...(byPackage.get(pkgDir) ?? []), file])
    }
    if (!entries.length) say('skip', 'web: no Tailwind v4 stylesheet (a CSS file with @import "tailwindcss") found')
    for (const [pkgDir, files] of byPackage) {
      const pkgFile = join(pkgDir, 'package.json')
      const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'))
      const where = `web (${rel(pkgDir)})`
      const missing = [BRAND, ...(o.ui ? [UI] : [])].filter((name) => !npmRange(pkg, name))
      if (!missing.length) say('already', `${where}: depends on ${BRAND}${o.ui ? ` and ${UI}` : ''} already (${npmRange(pkg, BRAND)})`)
      else {
        const specs = o.from?.length ? o.from : missing.map((name) => `${name}@${version}`)
        const rootPkg = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : null
        const workspace = pkgDir !== root && rootPkg?.workspaces ? ['--workspace', rel(pkgDir)] : []
        const cwd = workspace.length ? root : pkgDir
        const other = ['pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb'].find((f) => existsSync(join(cwd, f)) || existsSync(join(root, f)))
        const command = `npm install ${specs.join(' ')}${workspace.length ? ` --workspace ${workspace[1]}` : ''}`
        if (other) problems.push(`web (${rel(pkgDir)}): this project uses ${other.replace(/\..*/, '')}, not npm: add ${specs.join(' ')} with it`)
        else if (o.dryRun || o.install === false) say('manual', `${where}: ${o.dryRun ? 'would run' : 'run'} \`${command}\`${rel(cwd) === '.' ? '' : ` in ${rel(cwd)}`}`)
        else {
          const r = run('npm', ['install', ...specs, ...workspace], cwd)
          if (r.status !== 0) problems.push(`${where}: \`${command}\` failed (see above)`)
          else say('done', `${where}: installed ${specs.join(' ')}`)
        }
      }
      for (const file of files) {
        const before = readFileSync(file, 'utf8')
        const r = addBrandImports(before, { theme: app, ui: o.ui })
        if (r.problem) { problems.push(`${rel(file)}: ${r.problem}`); continue }
        if (r.css === before) { say('already', `${rel(file)}: imports the ${app} theme already`); continue }
        write(file, r.css)
        say('done', `${rel(file)}: ${r.changed ? `${o.dryRun ? 'would change' : 'changed'} ${r.changed}${r.added.length ? '; ' : ''}` : ''}${r.added.length ? `${added} ${r.added.join(' ')}` : ''}`)
      }
    }
  }

  // ---- apple
  if (wantApple) {
    const projects = xcodeProjects(root)
    if (!projects.length) say('skip', 'apple: no Xcode project found')
    for (const project of projects) {
      const pbx = join(project, 'project.pbxproj')
      const text = readFileSync(pbx, 'utf8')
      const name = rel(project)
      const targets = targetsOf(text)
      const chosen = o.targets?.length ? o.targets : targets.filter((t) => t.type === 'application').map((t) => t.name)
      if (!chosen.length) { problems.push(`${name}: no application target to link the package to (pass --target <name>)`); continue }
      const products = ['SeferBrand', ...(o.ui ? ['SeferUI'] : [])]
      let result
      try { result = addBrandPackage(text, { version, products, targets: chosen }) } catch (e) { problems.push(`${name}: ${e.message}`); continue }
      for (const m of result.missing) problems.push(`${name}: no target "${m}"`)
      if (result.changed) {
        write(pbx, result.text)
        say('done', `${name}: ${added} the Swift package (from ${version}) and link ${[...new Set(result.linked.map((l) => `${l.product} to ${l.target}`))].join(', ')}`)
      } else if (result.present.length) say('already', `${name}: ${[...new Set(result.present.map((p) => p.target))].join(', ')} link the package already${xcodeRef(text) ? ` (${xcodeRef(text).version})` : ''}`)
      const left = targets.filter((t) => !chosen.includes(t.name) && /app-extension|widget|extensionkit|watchkit|xpc/.test(t.type))
      if (left.length) say('manual', `${name}: not linked: ${left.map((t) => `${t.name} (${t.type})`).join(', ')}. A widget or share extension links SeferBrand like the app does and calls Brand.use(.${swiftName(app)}) at its entry point (--target adds it)`)

      // the sources: the roots first (they gain `.brandTheme`, so they need the import), then every file that uses a symbol
      const files = swiftFiles(dirname(project))
      let themed = 0
      const imported = new Set()
      let isApp = false
      for (const file of files) {
        let src = readFileSync(file, 'utf8')
        const original = src
        const scene = addBrandTheme(src, swiftName(app))
        if (scene.isApp) isApp = true
        if (scene.added) { src = scene.text; themed += scene.added }
        for (const s of scene.skipped) problems.push(`${rel(file)}: ${s} ends in a statement: add .brandTheme(.${swiftName(app)}) to its root view by hand`)
        const masked = mask(src)
        for (const [module, enabled] of [['SeferBrand', true], ['SeferUI', o.ui]]) {
          if (!enabled || !usesSymbol(masked, symbols[module])) continue
          const next = addImport(src, module)
          if (next !== src) { src = next; imported.add(file) }
        }
        if (src !== original) write(file, src)
      }
      if (themed) say('done', `${name}: ${added} .brandTheme(.${swiftName(app)}) to ${themed} scene${themed === 1 ? '' : 's'}`)
      else if (isApp) say('already', `${name}: every scene has .brandTheme already (or none could be found: check the app's root view)`)
      else problems.push(`${name}: no SwiftUI \`App\` found: add .brandTheme(.${swiftName(app)}) to the root view by hand (an AppKit or UIKit app sets the theme with Brand.use(.${swiftName(app)}))`)
      if (imported.size) say('done', `${name}: ${added} \`import\` to ${imported.size} file${imported.size === 1 ? '' : 's'} that use the package's symbols`)
    }
  }

  // ---- AGENTS.md
  const agents = ['AGENTS.md', 'CLAUDE.md'].map((f) => join(root, f)).find(existsSync) ?? join(root, 'AGENTS.md')
  const snippet = agentsSnippet()
  if (existsSync(agents)) {
    const current = readFileSync(agents, 'utf8')
    if (mentionsBrand(current)) say('already', `${rel(agents)}: points at the guidelines already`)
    else { write(agents, `${current.replace(/\s*$/, '')}\n\n${snippet}`); say('done', `${rel(agents)}: ${added} the "Brand and style" section`) }
  } else { write(agents, snippet); say('done', `${rel(agents)}: ${o.dryRun ? 'would create' : 'created'} it with the "Brand and style" section`) }

  return { lines, problems }
}

/** What adopting does not do: the judgment, for a person (or an agent) to take from here. */
export function nextSteps(app) {
  const theme = swiftName(app)
  return [
    'Review the diff, then build and run the app (light and dark).',
    'Replace the app\'s own colors, fonts and radii with roles from the theme (`--primary`, `bg-muted`, `theme.mutedForeground`, `BrandFont`); `brand literals <dir> --kind web|apple` lists what is left.',
    'Replace its SF Symbols and other icons with Lucide (`brand lucide icons.txt --out <Assets.xcassets>/Lucide` for Apple), and `brand accent ' + app + ' --out <Assets.xcassets>` for AccentColor.',
    'Delete the app\'s own copy of a shared control (color picker, rich select, grouped menu, chips) for @seferdesign/ui or SeferUI (--ui).',
    `Call Brand.use(.${theme}) once at launch if code outside a view (a menu bar item, a panel, a model) reads a role.`,
    'Wire `brand literals` into the app\'s CI and the brandLiterals ESLint block into its lint (`docs/enforcing.md` in the brand repo).',
    `Add the project to projects.json in the brand repo (app "${app}", its clients and checks), so \`npm run sync\` keeps it current.`,
  ]
}
