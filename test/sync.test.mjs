import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { manifest, bump, compare, isVersion, npmRange, xcodeRef, setXcodeRef } from '../scripts/lib/projects.mjs'
import { appNames, root } from '../scripts/tokens.mjs'

test('projects.json names real apps and well-formed clients', () => {
  for (const [name, p] of Object.entries(manifest.projects)) {
    assert.ok(p.app === null || appNames.includes(p.app), `${name}: "${p.app}" is not an app in tokens.json`)
    assert.ok(Object.keys(p.clients).length, `${name} has no client`)
    for (const [cname, c] of Object.entries(p.clients)) {
      assert.ok(['npm', 'apple'].includes(c.kind), `${name}.${cname}: kind`)
      assert.ok(c.dir, `${name}.${cname}: dir`)
      assert.ok(Array.isArray(c.verify) && c.verify.length, `${name}.${cname}: verify commands`)
      if (c.kind === 'apple') assert.ok(c.xcodeproj, `${name}.${cname}: xcodeproj`)
    }
  }
})

test('versions bump and compare', () => {
  assert.equal(bump('0.1.9', 'patch'), '0.1.10')
  assert.equal(bump('0.1.9', 'minor'), '0.2.0')
  assert.equal(bump('0.1.9', 'major'), '1.0.0')
  assert.equal(bump('0.1.9', '2.0.1'), '2.0.1')
  assert.throws(() => bump('0.1.9', 'big'))
  assert.ok(compare('0.10.0', '0.9.0') > 0)
  assert.ok(isVersion('1.2.3') && !isVersion('1.2') && !isVersion('v1.2.3'))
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

test('the release is set up: workflow, publish config, and one version for both packages', () => {
  assert.ok(existsSync(join(root, '.github/workflows/release.yml')))
  const pkg = JSON.parse(readFileSync(join(root, 'packages/npm/package.json'), 'utf8'))
  assert.equal(pkg.publishConfig.access, 'public')
  assert.equal(pkg.publishConfig.registry, undefined, 'the package is on npmjs.org')
  assert.equal(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, undefined, 'the root package has no version of its own')
})
