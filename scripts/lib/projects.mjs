// What scripts/sync-projects.mjs and scripts/release.mjs share: the project list, version handling, and reading and editing how a
// project depends on the brand package. Pure where it can be, so test/sync.test.mjs covers it.
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { root } from '../tokens.mjs'

export const PACKAGE = '@seferdesign/brand'
export const UI_PACKAGE = '@seferdesign/ui'
/** The npm packages of this repo, each in its own folder under packages/. One version covers all of them and the Swift package. */
export const PACKAGES = { [PACKAGE]: 'packages/npm', [UI_PACKAGE]: 'packages/ui' }
export const manifest = JSON.parse(readFileSync(join(root, 'projects.json'), 'utf8'))

/** Where the projects live: next to this repo, or under SDC_ROOT. */
export const sdcRoot = () => resolve(process.env.SDC_ROOT ?? join(root, '..'))
export const projectDir = (name, project = manifest.projects[name]) => join(sdcRoot(), project.dir ?? name)

// ---------------------------------------------------------------- versions

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/
export const isVersion = (v) => SEMVER.test(v)
export const parts = (v) => SEMVER.exec(v).slice(1).map(Number)
export function compare(a, b) {
  const [x, y] = [parts(a), parts(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

/**
 * A release is a calendar version, `YEAR.MONTH.N`: `2026.12.3` is the third release of December 2026. N counts from 1 within the month. The
 * numbers are not zero-padded (`2026.1.1`, not `2026.01.001`) because npm and SwiftPM both read the tag as semver, which has no leading zeros.
 */
export const CALVER = /^20\d\d\.(?:[1-9]|1[0-2])\.[1-9]\d*$/
export const isCalVer = (v) => CALVER.test(v)

/** The version the next release gets, given the versions already released: one more than the month's last, or 1 in a new month. */
export function nextVersion(released, now = new Date()) {
  const [year, month] = [now.getFullYear(), now.getMonth() + 1]
  const taken = released.filter(isCalVer).map(parts).filter(([y, m]) => y === year && m === month).map((p) => p[2])
  return `${year}.${month}.${Math.max(0, ...taken) + 1}`
}

const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

/** Every release tag (`v2026.12.1`) of this repo, as `2026.12.1`, oldest first. */
export function releases({ fetch = true } = {}) {
  if (fetch) { try { git(['fetch', '--tags', '--quiet']) } catch { /* offline, or no remote: use the tags we have */ } }
  return git(['tag', '--list', 'v*']).split('\n').map((t) => t.replace(/^v/, '')).filter(isVersion).sort(compare)
}

/** The newest release tag of this repo, as a version, or null before the first release. */
export const latestRelease = (options) => releases(options).at(-1) ?? null

/** The version in packages/npm/package.json: the one a release reads (packages/ui/package.json is written to match, and a test keeps them equal). */
export const packageVersion = () => JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8')).version

// ---------------------------------------------------------------- how a project depends on the package

/** The range an npm package.json asks of @seferdesign/brand (or of `name`, such as @seferdesign/ui), or null. */
export function npmRange(packageJsonText, name = PACKAGE) {
  const pkg = JSON.parse(packageJsonText)
  return pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? pkg.peerDependencies?.[name] ?? null
}

// Reading and editing an Xcode project's reference to the package is shared with `brand adopt` (it ships in the npm package).
export { xcodeRef, setXcodeRef } from '../../packages/npm/bin/xcode.mjs'

// A Swift package depends on brand in its Package.swift: `.package(url: "https://github.com/SeferDesign/brand", from: "1.2.3")`.
const SWIFT_REF = /(\.package\(\s*url:\s*"https:\/\/github\.com\/SeferDesign\/brand(?:\.git)?"\s*,\s*from:\s*")(\d+\.\d+\.\d+)(")/i

/** The version a Package.swift asks of brand `from:`, or null when it does not depend on it that way. */
export const swiftRef = (manifestText) => SWIFT_REF.exec(manifestText)?.[2] ?? null

/** The Package.swift asking `from: version`, or null when there is no such reference to change. */
export const setSwiftRef = (manifestText, version) => (swiftRef(manifestText) ? manifestText.replace(SWIFT_REF, `$1${version}$3`) : null)

// A Makefile without a package.json pins the `brand` command it runs: `npx --yes @seferdesign/brand@1.2.3 literals`.
const PIN = /(@seferdesign\/brand@)\d+\.\d+\.\d+/g

/** The text with every pinned `brand` command at `version`, or null when it pins none. */
export const setPinned = (text, version) => (text.search(PIN) < 0 ? null : text.replace(PIN, `$1${version}`))

export const exists = existsSync
