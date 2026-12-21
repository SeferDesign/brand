#!/usr/bin/env node
// Cuts a release: one tag and one version for everything here, even when only one package changed. The version is written to
// packages/npm/package.json (@seferdesign/brand) and packages/ui/package.json (@seferdesign/ui), and the tag `vX.Y.Z` is what the Swift
// products (SeferBrand and SeferUI) and `scripts/sync-projects.mjs` read. Pushing the tag runs .github/workflows/release.yml, which
// publishes both npm packages to npmjs.org (when a token is set) and creates the GitHub release.
//
//   node scripts/release.mjs <patch|minor|major|1.2.3> [--push] [--dry-run] [--skip-swift]
//
// Without --push it commits and tags locally and prints the command to push; nothing leaves this machine. --dry-run changes nothing.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { spawnSync, execFileSync } from 'node:child_process'
import { root } from './tokens.mjs'
import { bump, compare, isVersion, packageVersion, latestRelease, PACKAGES } from './lib/projects.mjs'

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: { push: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, 'skip-swift': { type: 'boolean' } },
})
const how = positionals[0]
if (!how) { console.error('Usage: node scripts/release.mjs <patch|minor|major|1.2.3> [--push] [--dry-run] [--skip-swift]'); process.exit(2) }

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const current = packageVersion()
const last = latestRelease()
// The first release is the version already in package.json (unless one is given); after that, a release is always a new version.
let next
try { const bumped = bump(current, how); next = last || isVersion(how) ? bumped : current } catch (e) { console.error(`${e.message}\nUsage: node scripts/release.mjs <patch|minor|major|1.2.3> [--push] [--dry-run] [--skip-swift]`); process.exit(2) }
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
if (!o['skip-swift']) step('swift test', 'swift', ['test'])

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
