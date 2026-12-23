import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { manifest, nextVersion, isCalVer, compare, isVersion, npmRange, xcodeRef, setXcodeRef, swiftRef, setSwiftRef, setPinned } from '../scripts/lib/projects.mjs'
import { appNames, root } from '../scripts/tokens.mjs'

test('projects.json names real apps and well-formed clients', () => {
  for (const [name, p] of Object.entries(manifest.projects)) {
    assert.ok(p.app === null || appNames.includes(p.app), `${name}: "${p.app}" is not an app in tokens.json`)
    assert.ok(Object.keys(p.clients).length, `${name} has no client`)
    for (const [cname, c] of Object.entries(p.clients)) {
      assert.ok(['npm', 'apple', 'swift'].includes(c.kind), `${name}.${cname}: kind`)
      assert.ok(c.dir, `${name}.${cname}: dir`)
      assert.ok(Array.isArray(c.verify) && c.verify.length, `${name}.${cname}: verify commands`)
      if (c.kind === 'apple') assert.ok(c.xcodeproj, `${name}.${cname}: xcodeproj`)
    }
  }
})

test('versions compare, and a release is a calendar version numbered within its month', () => {
  assert.ok(compare('0.10.0', '0.9.0') > 0)
  assert.ok(compare('2026.12.1', '0.2.6') > 0, 'the first calendar release is newer than the 0.x ones')
  assert.ok(compare('2026.12.10', '2026.12.9') > 0)
  assert.ok(compare('2027.1.1', '2026.12.30') > 0)
  assert.ok(isVersion('1.2.3') && !isVersion('1.2') && !isVersion('v1.2.3'))
  assert.ok(isCalVer('2026.12.1') && isCalVer('2026.1.12') && isCalVer('2031.10.100'))
  for (const bad of ['2026.01.1', '2026.12.001', '2026.13.1', '2026.0.1', '2026.12.0', '0.2.6', '26.12.1', 'v2026.12.1']) assert.equal(isCalVer(bad), false, bad)
  const december = new Date(2026, 11, 21)
  assert.equal(nextVersion([], december), '2026.12.1', 'the first release of the month')
  assert.equal(nextVersion(['0.2.6', '2026.11.4'], december), '2026.12.1', 'a new month starts again at 1, and the 0.x releases do not count')
  assert.equal(nextVersion(['0.2.6', '2026.12.1', '2026.12.2'], december), '2026.12.3')
  assert.equal(nextVersion(['2026.12.9', '2026.12.10'], december), '2026.12.11', 'numbers are compared as numbers')
  assert.equal(nextVersion(['2025.12.7'], december), '2026.12.1', 'December of another year is another month')
  assert.equal(nextVersion(['2026.12.2'], new Date(2027, 0, 5)), '2027.1.1', 'January has no leading zero')
  assert.ok(compare(nextVersion(['2026.12.2'], december), '2026.12.2') > 0)
})

test('an npm package.json is read for the range it asks', () => {
  assert.equal(npmRange('{"dependencies":{"@seferdesign/brand":"^0.2.0"}}'), '^0.2.0')
  assert.equal(npmRange('{"dependencies":{"react":"19"}}'), null)
})

const pbxproj = `/* Begin XCRemoteSwiftPackageReference section */
\t\tAAAA /* XCRemoteSwiftPackageReference "Kingfisher" */ = {
\t\t\tisa = XCRemoteSwiftPackageReference;
\t\t\trepositoryURL = "https://github.com/onevcat/Kingfisher.git";
\t\t\trequirement = {
\t\t\t\tkind = upToNextMajorVersion;
\t\t\t\tminimumVersion = 8.9.0;
\t\t\t};
\t\t};
\t\tBBBB /* XCRemoteSwiftPackageReference "brand" */ = {
\t\t\tisa = XCRemoteSwiftPackageReference;
\t\t\trepositoryURL = "https://github.com/SeferDesign/brand.git";
\t\t\trequirement = {
\t\t\t\tkind = upToNextMajorVersion;
\t\t\t\tminimumVersion = 0.1.0;
\t\t\t};
\t\t};
/* End XCRemoteSwiftPackageReference section */
`

test('an Xcode project is read and updated for the brand package only', () => {
  assert.deepEqual(xcodeRef(pbxproj), { kind: 'upToNextMajorVersion', version: '0.1.0' })
  const next = setXcodeRef(pbxproj, '0.3.0')
  assert.deepEqual(xcodeRef(next), { kind: 'upToNextMajorVersion', version: '0.3.0' })
  assert.match(next, /minimumVersion = 8\.9\.0;/) // Kingfisher is untouched
  assert.equal(xcodeRef(pbxproj.replace(/SeferDesign\/brand/, 'someone/else')), null)
  assert.equal(setXcodeRef('nothing here', '1.0.0'), null)
})

test('a Package.swift is read and updated for the brand package only', () => {
  const text = `dependencies: [
    .package(url: "https://github.com/SeferDesign/app-utils", from: "2026.12.2"),
    .package(url: "https://github.com/SeferDesign/brand", from: "2026.12.4"),
  ],`
  assert.equal(swiftRef(text), '2026.12.4')
  const next = setSwiftRef(text, '2026.12.6')
  assert.equal(swiftRef(next), '2026.12.6')
  assert.match(next, /app-utils", from: "2026\.12\.2"/)
  assert.equal(swiftRef(text.replace('SeferDesign/brand', 'someone/else')), null)
  assert.equal(setSwiftRef('nothing here', '1.0.0'), null)
})

test('the release is set up: workflow, publish config, and one version for both packages', () => {
  assert.ok(existsSync(join(root, '.github/workflows/release.yml')))
  const pkg = JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8'))
  assert.equal(pkg.publishConfig.access, 'public')
  assert.equal(pkg.publishConfig.registry, undefined, 'the package is on npmjs.org')
  assert.equal(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, undefined, 'the root package has no version of its own')
})

test('the release workflow publishes both npm packages (brand first), and skips what is out', () => {
  const workflow = readFileSync(join(root, '.github/workflows/release.yml'), 'utf8')
  assert.match(workflow, /id-token: write/, 'trusted publishing and provenance need the workflow\'s identity')
  assert.match(workflow, /npm publish/)
  assert.ok(workflow.indexOf('packages/npm packages/ui') > 0, 'brand is published before ui, which peers on it')
  assert.match(workflow, /npm view "\$name@\$version"/, 'a version that is on npmjs.org already is skipped, so a failed run can be run again')
  assert.doesNotMatch(workflow, /NPM_TOKEN|NODE_AUTH_TOKEN/, 'trusted publishing: no token is stored anywhere')
  assert.match(workflow, /v20\[0-9\]\{2\}/, 'a tag that is not a calendar version does not release')
  assert.ok(existsSync(join(root, 'RELEASING.md')), 'the npmjs.org setup is written down')
})

test('a Makefile that pins the brand command moves with the release', () => {
  const text = 'BRAND := npx --yes @seferdesign/brand@2026.12.3\n\t$(BRAND) literals\n\tnpx @seferdesign/brand@2026.12.4 lucide\n'
  assert.equal(setPinned(text, '2026.12.6'), 'BRAND := npx --yes @seferdesign/brand@2026.12.6\n\t$(BRAND) literals\n\tnpx @seferdesign/brand@2026.12.6 lucide\n')
  assert.equal(setPinned('check:\n\techo ok\n', '2026.12.6'), null)
})
