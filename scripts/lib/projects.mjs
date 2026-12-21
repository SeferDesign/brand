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
export function bump(current, how) {
  if (isVersion(how)) return how
  const [major, minor, patch] = parts(current)
  if (how === 'major') return `${major + 1}.0.0`
  if (how === 'minor') return `${major}.${minor + 1}.0`
  if (how === 'patch') return `${major}.${minor}.${patch + 1}`
  throw new Error(`"${how}" is not patch, minor, major or a version like 1.2.3`)
}

const git = (args, cwd = root) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

/** The newest release tag (`v1.2.3`) of this repo, as `1.2.3`, or null before the first release. */
export function latestRelease({ fetch = true } = {}) {
  if (fetch) { try { git(['fetch', '--tags', '--quiet']) } catch { /* offline, or no remote: use the tags we have */ } }
  const tags = git(['tag', '--list', 'v*']).split('\n').map((t) => t.replace(/^v/, '')).filter(isVersion)
  return tags.sort(compare).at(-1) ?? null
}

/** The version in packages/npm/package.json: the one a release reads (packages/ui/package.json is written to match, and a test keeps them equal). */
export const packageVersion = () => JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8')).version

// ---------------------------------------------------------------- how a project depends on the package

/** The range an npm package.json asks of @seferdesign/brand (or of `name`, such as @seferdesign/ui), or null. */
export function npmRange(packageJsonText, name = PACKAGE) {
  const pkg = JSON.parse(packageJsonText)
  return pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? pkg.peerDependencies?.[name] ?? null
}

const REF_BLOCK = /(\t\t\w+ \/\* XCRemoteSwiftPackageReference "[^"]+" \*\/ = \{\n)([\s\S]*?)(\n\t\t\};)/g
const BRAND_URL = /repositoryURL = "[^"]*github\.com[/:]SeferDesign\/brand(\.git)?"/i

/** How an Xcode project asks for the SeferBrand package: `{ kind, version }`, or null when it does not. */
export function xcodeRef(pbxproj) {
  for (const [, , body] of pbxproj.matchAll(REF_BLOCK)) {
    if (!BRAND_URL.test(body)) continue
    return { kind: /kind = (\w+);/.exec(body)?.[1] ?? null, version: /minimumVersion = ([\d.]+);/.exec(body)?.[1] ?? null }
  }
  return null
}

/** The project file with the brand package's `minimumVersion` set. Anything else about the reference is left alone. */
export function setXcodeRef(pbxproj, version) {
  let changed = false
  const out = pbxproj.replace(REF_BLOCK, (all, head, body, tail) => {
    if (!BRAND_URL.test(body) || !/minimumVersion = [\d.]+;/.test(body)) return all
    changed = true
    return head + body.replace(/minimumVersion = [\d.]+;/, `minimumVersion = ${version};`) + tail
  })
  return changed ? out : null
}

export const exists = existsSync
