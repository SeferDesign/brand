#!/usr/bin/env node
// Cuts a release: one tag and one version for everything here, even when only one package changed. The version is a calendar version,
// YEAR.MONTH.N (2026.12.1 is the first release of December 2026; N counts within the month, and nothing is zero-padded because npm and
// SwiftPM read it as semver). It is written to packages/npm/package.json (@seferdesign/brand) and packages/ui/package.json (@seferdesign/ui),
// and the tag `vYEAR.MONTH.N` is what the Swift products (SeferBrand and SeferUI) and `scripts/sync-projects.mjs` read. Pushing the tag runs
// .github/workflows/release.yml, which publishes both npm packages to npmjs.org and creates the GitHub release (RELEASING.md).
//
//   node scripts/release.mjs [--push] [--dry-run] [--skip-swift]
//
// Without --push it commits and tags locally and prints the command to push; nothing leaves this machine. --dry-run changes nothing.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { spawnSync, execFileSync } from 'node:child_process'
import { root } from './tokens.mjs'
import { compare, nextVersion, packageVersion, releases, PACKAGES } from './lib/projects.mjs'

const USAGE = 'Usage: node scripts/release.mjs [--push] [--dry-run] [--skip-swift]\nThe version is the date: YEAR.MONTH.N, the Nth release of the month. It cannot be chosen.'
let parsed
try { parsed = parseArgs({ allowPositionals: true, options: { push: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, 'skip-swift': { type: 'boolean' } } }) } catch (e) { console.error(`${e.message}\n${USAGE}`); process.exit(2) }
const { values: o, positionals } = parsed
if (positionals.length) { console.error(`"${positionals.join(' ')}" is not an option: releases are numbered by the calendar now (patch, minor and major are gone).\n${USAGE}`); process.exit(2) }

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const current = packageVersion()
const released = releases()
const last = released.at(-1) ?? null
const next = nextVersion(released)
const tag = `v${next}`

const problems = []
const hasRemote = (() => { try { git('remote', 'get-url', 'origin'); return true } catch { return false } })()
const defaultBranch = (() => { try { return git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD').replace(/^origin\//, '') } catch { return 'main' } })()
if (git('branch', '--show-current') !== defaultBranch) problems.push(`not on ${defaultBranch}`)
if (git('status', '--porcelain')) problems.push('uncommitted changes')
if (git('tag', '--list', tag)) problems.push(`${tag} already exists`)
if (last && compare(next, last) <= 0) problems.push(`${next} is not newer than the last release, v${last}`)
if (hasRemote) {
  try { git('fetch', '--quiet'); if (Number(git('rev-list', '--count', `HEAD..origin/${defaultBranch}`)) > 0) problems.push(`behind origin/${defaultBranch}: pull first`) } catch { /* offline */ }
}

console.log(`${last ? `Last release v${last}` : 'No release yet'}; package.json says ${current}. This would release ${tag}.`)
if (problems.length) { console.log(`Cannot release: ${problems.join('; ')}.`); process.exit(o['dry-run'] ? 0 : 1) }
if (o['dry-run']) { console.log('Dry run: nothing changed.'); process.exit(0) }

const step = (label, cmd, args) => {
  console.log(`\n== ${label}`)
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit' })
  if (r.status !== 0) { console.error(`${label} failed; nothing was tagged.`); process.exit(1) }
}
step('npm run check', 'npm', ['run', 'check', '--silent'])
step('npm test', 'npm', ['test', '--silent'])
// CI has no Mac, so this is where a release is checked in Swift (the second build is what a widget or share extension links).
if (!o['skip-swift']) {
  step('swift test', 'swift', ['test'])
  step('swift build SeferBrand for an extension', 'swift', ['build', '--target', 'SeferBrand', '-Xswiftc', '-application-extension'])
}

// Every package takes the new version, so a change to one of them (a UI-only change, say) still moves the shared version.
const files = Object.values(PACKAGES).map((dir) => `${dir}/package.json`)
const stale = files.filter((f) => JSON.parse(readFileSync(join(root, f), 'utf8')).version !== current)
if (next !== current || stale.length) {
  for (const f of files) {
    const file = join(root, f)
    writeFileSync(file, readFileSync(file, 'utf8').replace(/("version": ")[^"]+(")/, `$1${next}$2`))
  }
  git('add', ...files)
  if (git('status', '--porcelain', '--', ...files)) git('commit', '-m', `Release ${tag}`)
}
git('tag', '-a', tag, '-m', `Release ${tag}`)
console.log(`\nTagged ${tag}.`)
if (o.push && hasRemote) {
  step('git push', 'git', ['push', 'origin', defaultBranch, tag])
  console.log('Pushed. The release workflow publishes the npm packages and creates the GitHub release.')
} else {
  console.log(`Publish it with: git push origin ${defaultBranch} ${tag}`)
}
