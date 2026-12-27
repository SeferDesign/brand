#!/usr/bin/env node
// Brings the projects in projects.json up to the latest release of this package, and reports where each stands.
//
//   node scripts/sync-projects.mjs                         report only: nothing is changed
//   node scripts/sync-projects.mjs --only pm,biz           just those projects
//   node scripts/sync-projects.mjs --only pm --apply       update pm to the latest release, then run its checks
//   node scripts/sync-projects.mjs --only pm --path DIR    work in DIR (a git worktree of pm) instead of pm's own checkout
//
// Options: --version 1.2.3 (instead of the latest release), --local (install this checkout's npm packages as tarballs, to try
// it before a release), --no-verify, --no-resolve (do not run xcodebuild -resolvePackageDependencies), --allow-dirty, --offline.
//
// --apply changes dependency files only (package.json and its lockfile, the Xcode project or Package.swift, Package.resolved, and the
// `brand` version a Makefile pins). It never
// commits, and it cannot adopt the package into a project that does not use it yet: that is `npm run adopt` (the `brand adopt` command),
// which the /brand-sync skill runs.
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs'
import { join, relative } from 'node:path'
import { tmpdir } from 'node:os'
import { parseArgs } from 'node:util'
import { spawnSync, execFileSync } from 'node:child_process'
import { root, appNames, themedApps } from './tokens.mjs'
import { countLiterals } from '../packages/npm/bin/literals.mjs'
import { manifest, projectDir, latestRelease, packageVersion, isVersion, compare, npmRange, xcodeRef, setXcodeRef, swiftRef, setSwiftRef, setPinned, PACKAGE, UI_PACKAGE, PACKAGES } from './lib/projects.mjs'

const { values: o } = parseArgs({
  options: {
    only: { type: 'string' }, version: { type: 'string' }, path: { type: 'string' }, apply: { type: 'boolean' }, local: { type: 'boolean' },
    'no-verify': { type: 'boolean' }, 'no-resolve': { type: 'boolean' }, 'allow-dirty': { type: 'boolean' }, offline: { type: 'boolean' }, help: { type: 'boolean' },
  },
})
if (o.help) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(0) }

const die = (msg) => { console.error(msg); process.exit(2) }
const inactive = Object.keys(manifest.projects).filter((n) => manifest.projects[n].inactive)
const names = o.only ? o.only.split(',').map((s) => s.trim()) : Object.keys(manifest.projects).filter((n) => !inactive.includes(n))
for (const n of names) if (!manifest.projects[n]) die(`No project "${n}" in projects.json (${Object.keys(manifest.projects).join(', ')}).`)
if (o.path && names.length !== 1) die('--path needs exactly one project: --only <name>.')
if (o.version && !isVersion(o.version)) die(`--version ${o.version} is not like 1.2.3.`)

const released = latestRelease({ fetch: !o.offline })
const target = o.version ?? released
const run = (cmd, cwd, opts = {}) => spawnSync('sh', ['-c', cmd], { cwd, encoding: 'utf8', maxBuffer: 1 << 26, ...opts })
const gitOut = (dir, ...args) => { try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return '' } }

// ---------------------------------------------------------------- reading a project

/** The literal counts of a client's folder, or none when it is not there (a project that has not been checked out in full). */
const literalsIn = (cdir, kind) => { try { return existsSync(cdir) ? countLiterals(cdir, kind) : {} } catch { return {} } }

function inspect(name) {
  const project = manifest.projects[name]
  const dir = o.path ?? projectDir(name, project)
  const info = { name, dir, found: existsSync(dir), clients: {} }
  if (!existsSync(dir)) return { ...info, found: false }
  info.branch = gitOut(dir, 'branch', '--show-current') || '(detached)'
  info.dirty = gitOut(dir, 'status', '--porcelain') !== ''
  const agents = join(dir, 'AGENTS.md')
  info.guidelines = existsSync(agents) && /SeferDesign\/brand|@seferdesign\/brand/i.test(readFileSync(agents, 'utf8'))
  if (project.app && !appNames.includes(project.app)) info.problem = `"${project.app}" is not an app in tokens.json`
  info.themed = project.app ? themedApps.includes(project.app) : null

  for (const [cname, c] of Object.entries(project.clients)) {
    const cdir = join(dir, c.dir)
    const client = { kind: c.kind, current: null, literals: {} }
    if (c.kind === 'npm') {
      const file = join(cdir, 'package.json')
      client.current = existsSync(file) ? npmRange(readFileSync(file, 'utf8')) : null
      // A project that also uses the UI controls takes them at the same version: one release covers both.
      client.ui = existsSync(file) ? npmRange(readFileSync(file, 'utf8'), UI_PACKAGE) : null
      Object.assign(client.literals, literalsIn(cdir, 'web'))
    } else if (c.kind === 'swift') {
      const file = join(cdir, 'Package.swift')
      const from = existsSync(file) ? swiftRef(readFileSync(file, 'utf8')) : null
      client.current = from ? `^${from}` : null
      Object.assign(client.literals, literalsIn(cdir, 'apple'))
    } else {
      const file = join(dir, c.xcodeproj, 'project.pbxproj')
      const ref = existsSync(file) ? xcodeRef(readFileSync(file, 'utf8')) : null
      client.current = ref ? `${ref.kind === 'upToNextMajorVersion' ? '^' : ref.kind + ' '}${ref.version}` : null
      Object.assign(client.literals, literalsIn(cdir, 'apple'))
    }
    info.clients[cname] = client
  }
  return info
}

function report(info) {
  const head = `${info.name}  ${info.found === false ? '(not found at ' + info.dir + ')' : `${info.branch}${info.dirty ? ', uncommitted changes' : ', clean'}`}`
  console.log(head)
  if (info.found === false) return
  if (info.problem) console.log(`  ! ${info.problem}`)
  for (const [cname, c] of Object.entries(info.clients)) {
    const state = c.current ? `uses ${c.current}${target && !c.current.endsWith(target) ? `  (latest ${target})` : ''}` : 'not adopted'
    const lit = Object.entries(c.literals).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(', ') || 'none'
    console.log(`  ${cname.padEnd(6)} ${c.kind === 'npm' ? PACKAGE : 'SeferBrand'}: ${state}\n         still literal: ${lit}`)
    if (c.ui) console.log(`         ${UI_PACKAGE}: uses ${c.ui}${target && !c.ui.endsWith(target) ? `  (latest ${target})` : ''}`)
  }
  if (info.themed === false) console.log(`  ! no theme for "${manifest.projects[info.name].app}" in tokens.json: its accent has to be added there (and released) first`)
  console.log(`  AGENTS.md points at the guidelines: ${info.guidelines ? 'yes' : 'no'}`)
}

// ---------------------------------------------------------------- applying

function applyClient(info, cname) {
  const project = manifest.projects[info.name]
  const c = project.clients[cname]
  const cdir = join(info.dir, c.dir)
  const state = info.clients[cname]
  if (!state.current) return { ok: false, note: 'not adopted yet: `npm run adopt -- <app> <project dir>` does the mechanical part (the /brand-sync skill runs it)' }

  if (c.kind === 'npm') {
    const installIn = info.dir
    // @seferdesign/brand, and @seferdesign/ui too where the project uses it: both are at the release's version.
    const names = state.ui ? [PACKAGE, UI_PACKAGE] : [PACKAGE]
    let specs = names.map((name) => `${name}@${target}`)
    if (o.local) {
      const out = mkdtempSync(join(tmpdir(), 'brand-pack-'))
      specs = []
      for (const name of names) {
        const packed = run(`npm pack --pack-destination ${out} --silent`, join(root, PACKAGES[name]))
        if (packed.status !== 0) return { ok: false, note: `npm pack failed:\n${packed.stderr}` }
        specs.push(join(out, packed.stdout.trim().split('\n').at(-1)))
      }
    }
    const r = run(`npm install ${specs.map((spec) => JSON.stringify(spec)).join(' ')}${c.workspace ? ` --workspace ${c.workspace}` : ''}`, installIn)
    if (r.status !== 0) return { ok: false, note: `npm install failed:\n${(r.stderr || r.stdout).split('\n').slice(-12).join('\n')}` }
    return { ok: true, note: o.local ? 'installed this checkout as a tarball: do not commit it' : `now ${npmRange(readFileSync(join(cdir, 'package.json'), 'utf8'))}${state.ui ? ` (and ${UI_PACKAGE})` : ''}` }
  }

  if (o.local) return { ok: false, note: c.kind === 'swift' ? `--local is for npm; for a Swift package, run \`swift package edit brand --path ${root}\`` : '--local is for npm; for Swift, point the project at this checkout in Xcode (Add Local package)' }
  // The `brand` command an app without a package.json runs from its Makefile moves with the package it links.
  for (const makefile of new Set([join(info.dir, 'Makefile'), join(cdir, 'Makefile')])) {
    const pinned = existsSync(makefile) ? setPinned(readFileSync(makefile, 'utf8'), target) : null
    if (pinned !== null) writeFileSync(makefile, pinned)
  }
  if (c.kind === 'swift') {
    const manifestFile = join(cdir, 'Package.swift')
    const text = setSwiftRef(readFileSync(manifestFile, 'utf8'), target)
    if (text === null) return { ok: false, note: 'Package.swift does not ask brand `from:` a version: change it by hand' }
    writeFileSync(manifestFile, text)
    if (!o['no-resolve']) {
      const r = run('swift package update brand', cdir)
      if (r.status !== 0) return { ok: false, note: `swift could not resolve the package:\n${(r.stderr || r.stdout).split('\n').slice(-12).join('\n')}` }
    }
    return { ok: true, note: `from ${target}` }
  }
  const file = join(info.dir, c.xcodeproj, 'project.pbxproj')
  const next = setXcodeRef(readFileSync(file, 'utf8'), target)
  if (next === null) return { ok: false, note: 'the package reference has no minimumVersion (it is pinned some other way): change it by hand' }
  writeFileSync(file, next)
  if (!o['no-resolve']) {
    const r = run(`xcodebuild -resolvePackageDependencies -project ${JSON.stringify(c.xcodeproj)}`, info.dir)
    if (r.status !== 0) return { ok: false, note: `xcodebuild could not resolve the package:\n${(r.stderr || r.stdout).split('\n').slice(-12).join('\n')}` }
  }
  return { ok: true, note: `minimumVersion ${target}` }
}

function verifyClient(info, cname) {
  for (const cmd of manifest.projects[info.name].clients[cname].verify ?? []) {
    process.stdout.write(`  verify ${cname}: ${cmd} ... `)
    const r = run(cmd, info.dir)
    if (r.status === 0) { console.log('ok'); continue }
    console.log('FAILED')
    console.log((r.stdout + r.stderr).split('\n').slice(-25).map((l) => '    ' + l).join('\n'))
    return false
  }
  return true
}

// ---------------------------------------------------------------- run

console.log(released ? `Latest release: v${released}` : `No release yet (tag one with npm run release). This checkout is ${packageVersion()}.`)
if (o.version) console.log(`Using v${o.version}.`)
console.log()

const infos = names.map(inspect)
infos.forEach((i) => { report(i); console.log() })
if (!o.only) for (const n of inactive) console.log(`Skipped ${n}: ${manifest.projects[n].inactive}`)
if (!o.apply) process.exit(0)

if (!target && !o.local) die('There is no release to update to: pass --version, or --local to try this checkout.')
let failed = 0
for (const info of infos) {
  console.log(`== ${info.name}`)
  if (info.found === false) { console.log('  skipped: not found'); failed++; continue }
  if (info.dirty && !o['allow-dirty']) { console.log('  skipped: it has uncommitted changes (use a clean worktree, or --allow-dirty)'); failed++; continue }
  for (const cname of Object.keys(info.clients)) {
    const { ok, note } = applyClient(info, cname)
    console.log(`  ${cname}: ${ok ? 'updated' : 'not updated'}: ${note}`)
    if (!ok) { failed++; continue }
    if (!o['no-verify'] && !verifyClient(info, cname)) failed++
  }
}
console.log(failed ? `\n${failed} step(s) need attention.` : `\nAll updated${o['no-verify'] ? '' : ' and verified'}. Nothing is committed.`)
process.exit(failed ? 1 : 0)
