// `brand adopt`: the Xcode project edits, the Swift source edits, the CSS imports and the whole command on a throwaway app.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { root } from '../scripts/tokens.mjs'
import { addBrandPackage, targetsOf, xcodeRef } from '../packages/npm/bin/xcode.mjs'
import { mask, closing, addImport, addBrandTheme, usesSymbol } from '../packages/npm/bin/swift.mjs'
import { addBrandImports, agentsSnippet, cssEntries, swiftName } from '../packages/npm/bin/adopt.mjs'

const bin = join(root, 'packages/npm/bin/brand.mjs')
const symbols = JSON.parse(readFileSync(join(root, 'packages/npm/dist/swift-symbols.json'), 'utf8'))
const guidelines = readFileSync(join(root, 'guidelines/README.md'), 'utf8')

// ---------------------------------------------------------------- an Xcode project with an app, its tests and a widget, and no packages

const pbxproj = `// !$*UTF8*$!
{
	archiveVersion = 1;
	classes = {
	};
	objectVersion = 77;
	objects = {

/* Begin PBXContainerItemProxy section */
		DD0000000000000000000032 /* PBXContainerItemProxy */ = {
			isa = PBXContainerItemProxy;
		};
/* End PBXContainerItemProxy section */

/* Begin PBXFrameworksBuildPhase section */
		DD000000000000000000000E /* Frameworks */ = {
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
		DD0000000000000000000018 /* Frameworks */ = {
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
		DD0000000000000000000019 /* Frameworks */ = {
			isa = PBXFrameworksBuildPhase;
			buildActionMask = 2147483647;
			files = (
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
/* End PBXFrameworksBuildPhase section */

/* Begin PBXNativeTarget section */
		DD000000000000000000000A /* Demo */ = {
			isa = PBXNativeTarget;
			buildConfigurationList = DD0000000000000000000029 /* Build configuration list for PBXNativeTarget "Demo" */;
			buildPhases = (
				DD000000000000000000000D /* Sources */,
				DD000000000000000000000E /* Frameworks */,
			);
			buildRules = (
			);
			dependencies = (
			);
			name = Demo;
			packageProductDependencies = (
			);
			productName = Demo;
			productType = "com.apple.product-type.application";
		};
		DD0000000000000000000014 /* DemoTests */ = {
			isa = PBXNativeTarget;
			buildPhases = (
				DD0000000000000000000018 /* Frameworks */,
			);
			name = DemoTests;
			productName = DemoTests;
			productType = "com.apple.product-type.bundle.unit-test";
		};
		DD0000000000000000000020 /* DemoWidget */ = {
			isa = PBXNativeTarget;
			buildPhases = (
				DD0000000000000000000019 /* Frameworks */,
			);
			name = DemoWidget;
			productName = DemoWidget;
			productType = "com.apple.product-type.app-extension";
		};
/* End PBXNativeTarget section */

/* Begin PBXProject section */
		DD0000000000000000000001 /* Project object */ = {
			isa = PBXProject;
			mainGroup = DD0000000000000000000002;
			minimizedProjectReferenceProxies = 1;
			preferredProjectObjectVersion = 77;
			productRefGroup = DD0000000000000000000003 /* Products */;
			projectDirPath = "";
			projectRoot = "";
			targets = (
				DD000000000000000000000A /* Demo */,
				DD0000000000000000000014 /* DemoTests */,
				DD0000000000000000000020 /* DemoWidget */,
			);
		};
/* End PBXProject section */

/* Begin XCConfigurationList section */
		DD0000000000000000000029 /* Build configuration list for PBXNativeTarget "Demo" */ = {
			isa = XCConfigurationList;
		};
/* End XCConfigurationList section */
	};
	rootObject = DD0000000000000000000001 /* Project object */;
}
`

test('an Xcode project is read: its targets, their kinds and what they link', () => {
  assert.deepEqual(targetsOf(pbxproj).map((t) => [t.name, t.type, t.products]), [['Demo', 'application', []], ['DemoTests', 'bundle.unit-test', []], ['DemoWidget', 'app-extension', []]])
  assert.ok(targetsOf(pbxproj).every((t) => t.frameworks))
})

test('the brand package is added to an Xcode project and linked to the app target only', () => {
  const r = addBrandPackage(pbxproj, { version: '2026.12.1', products: ['SeferBrand', 'SeferUI'], targets: ['Demo'] })
  assert.deepEqual(r.linked, [{ target: 'Demo', product: 'SeferBrand' }, { target: 'Demo', product: 'SeferUI' }])
  assert.deepEqual(xcodeRef(r.text), { kind: 'upToNextMajorVersion', version: '2026.12.1' })
  const [app, tests, widget] = targetsOf(r.text)
  assert.deepEqual(app.products, ['SeferBrand', 'SeferUI'])
  assert.deepEqual([tests.products, widget.products], [[], []])
  // the sections Xcode keeps, in its order, and every id it refers to is defined once
  const sections = [...r.text.matchAll(/Begin (\w+) section/g)].map((m) => m[1])
  assert.deepEqual(sections, [...sections].sort())
  assert.ok(sections.includes('PBXBuildFile') && sections.includes('XCRemoteSwiftPackageReference') && sections.includes('XCSwiftPackageProductDependency'))
  assert.match(r.text, /packageReferences = \(\n\t\t\t\t\w{24} \/\* XCRemoteSwiftPackageReference "brand" \*\/,\n\t\t\t\);\n\t\t\tpreferredProjectObjectVersion/)
  const ids = [...r.text.matchAll(/^\t\t(\w{24}) \/\*/gm)].map((m) => m[1])
  assert.equal(new Set(ids).size, ids.length, 'no id is used twice')
  for (const [, id] of r.text.matchAll(/(?:productRef|package) = (\w{24})/g)) assert.ok(ids.includes(id), `${id} is defined`)
  assert.match(r.text, /files = \(\n\t\t\t\t\w{24} \/\* SeferBrand in Frameworks \*\/,\n\t\t\t\t\w{24} \/\* SeferUI in Frameworks \*\/,\n\t\t\t\);/)
})

test('adding the package twice changes nothing, and a package the project has is kept at its version', () => {
  const once = addBrandPackage(pbxproj, { version: '2026.12.1', targets: ['Demo'] })
  const twice = addBrandPackage(once.text, { version: '2027.1.1', targets: ['Demo'] })
  assert.equal(twice.changed, false)
  assert.deepEqual(twice.present, [{ target: 'Demo', product: 'SeferBrand' }])
  // another target takes the same package reference, not a second one
  const more = addBrandPackage(once.text, { version: '2027.1.1', targets: ['Demo', 'DemoWidget'] })
  assert.deepEqual(more.linked, [{ target: 'DemoWidget', product: 'SeferBrand' }])
  assert.equal([...more.text.matchAll(/isa = XCRemoteSwiftPackageReference/g)].length, 1)
  assert.equal(xcodeRef(more.text).version, '2026.12.1')
  assert.deepEqual(addBrandPackage(pbxproj, { version: '1.0.0', targets: ['Nope'] }).missing, ['Nope'])
  assert.throws(() => addBrandPackage('not a project', { version: '1.0.0', targets: ['Demo'] }), /not an Xcode project/)
})

// ---------------------------------------------------------------- Swift source

test('masking leaves code and blanks comments and the text of strings', () => {
  const src = 'let a = "Brand {" // Brand {\n/* Lucide( /* nested */ */ let b = "\\(Brand.x) \\"Tone\\""\nlet c = #"Lucide("raw")"#\nlet d = """\n  Brand\n  """\n'
  const m = mask(src)
  assert.equal(m.length, src.length)
  assert.ok(!/Lucide|Tone|\{/.test(m.replace('Brand.x', '')), m)
  assert.match(m, /Brand\.x/, 'an interpolation is code')
  assert.equal(closing('a { b ( c ) } d', 2), 12)
})

test('a file gets the import when it uses a symbol, in its alphabetical place, and not twice', () => {
  const brand = symbols.SeferBrand
  assert.ok(usesSymbol(mask('Lucide("bell")'), brand) && usesSymbol(mask('x.brandTheme(.pm)'), brand) && usesSymbol(mask('Brand.use(.pm)'), brand))
  assert.ok(usesSymbol(mask('Button("Save", icon: "check") { }'), brand) && usesSymbol(mask('Button(String(a), icon: "check") { }'), brand))
  assert.ok(!usesSymbol(mask('Text("Lucide") // Brand\nlet x = SeferBrandish\nButton("Save") { }'), brand), 'a string, a comment, a longer name and a Button without an icon are not uses')
  assert.equal(addImport('import SwiftUI\n\nstruct A {}\n', 'SeferBrand'), 'import SeferBrand\nimport SwiftUI\n\nstruct A {}\n')
  assert.equal(addImport('import AppKit\nimport SwiftUI\n', 'SeferBrand'), 'import AppKit\nimport SeferBrand\nimport SwiftUI\n')
  assert.equal(addImport('import Foundation\n', 'SeferBrand'), 'import Foundation\nimport SeferBrand\n')
  assert.equal(addImport('//\n//  A.swift\n//\n\nstruct A {}\n', 'SeferBrand'), '//\n//  A.swift\n//\n\nimport SeferBrand\n\nstruct A {}\n')
  const done = 'import SeferBrand\nimport SwiftUI\n'
  assert.equal(addImport(done, 'SeferBrand'), done)
})

const app = `import SwiftUI

@main
struct DemoApp: App {
    @State private var session = Session()

    var body: some Scene {
        #if os(macOS)
        Window("Demo", id: "main") {
            RootView()
                .environment(session)
                .frame(minWidth: 860)
        }
        .defaultSize(width: 1180, height: 760)

        Settings {
            SettingsView()
        }

        MenuBarExtra("Demo", systemImage: "bolt") {
            MenuContent()
        } label: {
            Label("Demo", systemImage: "bolt")
        }
        #else
        WindowGroup { file in
            RootView()
        }
        #endif
    }
}
`

test('.brandTheme goes on the root view of every scene, after its own modifiers, and not twice', () => {
  const r = addBrandTheme(app, 'githubActions')
  assert.equal(r.added, 4)
  assert.match(r.text, /\.frame\(minWidth: 860\)\n {16}\.brandTheme\(\.githubActions\)\n {8}\}/)
  assert.match(r.text, /SettingsView\(\)\n {16}\.brandTheme\(\.githubActions\)\n {8}\}/)
  assert.match(r.text, /MenuContent\(\)\n {16}\.brandTheme\(\.githubActions\)\n {8}\} label: \{\n {12}Label\("Demo", systemImage: "bolt"\)\n {8}\}/, 'the label closure is left alone')
  assert.match(r.text, /WindowGroup \{ file in\n {12}RootView\(\)\n {16}\.brandTheme\(\.githubActions\)\n {8}\}/)
  assert.deepEqual(addBrandTheme(r.text, 'githubActions'), { text: r.text, added: 0, skipped: [], isApp: true })
  assert.equal(addBrandTheme('struct A: View { var body: some View { Text("x") } }', 'pm').isApp, false, 'a file with no App is left alone')
  const odd = addBrandTheme('struct A: App { var body: some Scene { WindowGroup {\n  if x { A() } else { B() }\n} } }', 'pm')
  assert.equal(odd.added, 0)
  assert.equal(odd.skipped.length, 1, 'a closure that ends in an if is for a person')
  assert.equal(swiftName('github-actions'), 'githubActions')
})

// ---------------------------------------------------------------- CSS and AGENTS.md

test('the brand imports go after tailwindcss, once, and an other theme is replaced', () => {
  const css = '@import "tailwindcss";\n@source not "../.next";\n\nbody { color: red }\n'
  const r = addBrandImports(css, { theme: 'pm', ui: true })
  assert.equal(r.css, '@import "tailwindcss";\n@import "@seferdesign/brand/css/pm";\n@import "@seferdesign/brand/tailwind";\n@import "@seferdesign/ui/css";\n@source not "../.next";\n\nbody { color: red }\n')
  assert.deepEqual(addBrandImports(r.css, { theme: 'pm', ui: true }), { css: r.css, added: [], changed: null })
  const base = addBrandImports('@import "tailwindcss";\n@import "@seferdesign/brand/css";\n@import "@seferdesign/brand/tailwind";\n', { theme: 'doors' })
  assert.match(base.css, /^@import "tailwindcss";\n@import "@seferdesign\/brand\/css\/doors";\n@import "@seferdesign\/brand\/tailwind";\n$/)
  assert.match(base.changed, /became/)
  assert.equal(addBrandImports('@import "tailwindcss";\r\nbody {}\r\n', { theme: 'pm' }).css, '@import "tailwindcss";\r\n@import "@seferdesign/brand/css/pm";\r\n@import "@seferdesign/brand/tailwind";\r\nbody {}\r\n')
  assert.ok(addBrandImports('body {}', { theme: 'pm' }).problem)
})

test('the AGENTS.md snippet is the one in the guidelines', () => {
  assert.ok(guidelines.includes(agentsSnippet().trim()))
  assert.match(agentsSnippet(), /^## Brand and style\n/)
})

// ---------------------------------------------------------------- the command, on an app with a web client in a workspace and an Apple client

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'brand-adopt-'))
  const put = (path, text) => { mkdirSync(join(dir, path, '..'), { recursive: true }); writeFileSync(join(dir, path), text) }
  put('package.json', JSON.stringify({ name: 'demo', private: true, workspaces: ['web'] }))
  put('web/package.json', JSON.stringify({ name: 'web', dependencies: { tailwindcss: '^4' } }))
  put('web/app/globals.css', '@import "tailwindcss";\n')
  put('web/node_modules/dep/ignored.css', '@import "tailwindcss";\n')
  put('apple/Demo.xcodeproj/project.pbxproj', pbxproj)
  put('apple/Demo/DemoApp.swift', app)
  put('apple/Demo/Icons.swift', 'import SwiftUI\n\nstruct Row: View { var body: some View { Lucide("bell") } }\n')
  put('apple/Demo/Plain.swift', 'import SwiftUI\n\nstruct Plain: View { var body: some View { Text("Brand") } }\n')
  put('apple/DemoTests/IconTests.swift', 'import XCTest\nfinal class T { let x = Lucide("bell") }\n')
  put('AGENTS.md', '# Demo\n\nRules.\n')
  return dir
}
const adopt = (dir, ...args) => spawnSync(process.execPath, [bin, 'adopt', 'github-actions', dir, '--no-install', ...args], { encoding: 'utf8' })

test('brand adopt does the whole mechanical part, and a second run does nothing', () => {
  const dir = fixture()
  const first = adopt(dir)
  assert.equal(first.status, 0, first.stdout + first.stderr)
  assert.match(first.stdout, /npm install @seferdesign\/brand@\S+ --workspace web/)
  assert.match(readFileSync(join(dir, 'web/app/globals.css'), 'utf8'), /^@import "tailwindcss";\n@import "@seferdesign\/brand\/css\/github-actions";\n@import "@seferdesign\/brand\/tailwind";\n$/)
  assert.deepEqual(cssEntries(dir).map((f) => f.slice(dir.length)), ['/web/app/globals.css'], 'node_modules is not searched')
  const project = readFileSync(join(dir, 'apple/Demo.xcodeproj/project.pbxproj'), 'utf8')
  assert.deepEqual(targetsOf(project).map((t) => t.products), [['SeferBrand'], [], []])
  assert.match(first.stdout, /DemoWidget \(app-extension\)/, 'a widget is named, not linked')
  const read = (f) => readFileSync(join(dir, f), 'utf8')
  assert.equal((read('apple/Demo/DemoApp.swift').match(/\.brandTheme\(\.githubActions\)/g) ?? []).length, 4)
  assert.ok(read('apple/Demo/DemoApp.swift').startsWith('import SeferBrand\nimport SwiftUI'))
  assert.ok(read('apple/Demo/Icons.swift').startsWith('import SeferBrand\n'))
  assert.equal(read('apple/Demo/Plain.swift'), 'import SwiftUI\n\nstruct Plain: View { var body: some View { Text("Brand") } }\n', 'a file with no symbol is untouched')
  assert.ok(!read('apple/DemoTests/IconTests.swift').includes('SeferBrand'), 'tests are left to their own target')
  assert.ok(read('AGENTS.md').includes('## Brand and style') && read('AGENTS.md').startsWith('# Demo\n\nRules.\n\n## Brand and style'))

  const second = adopt(dir)
  assert.equal(second.status, 0, second.stdout)
  assert.doesNotMatch(second.stdout, /^\s+\+ /m, 'nothing is done twice')
  assert.equal(read('apple/Demo.xcodeproj/project.pbxproj'), project)
})

test('brand adopt --dry-run changes nothing, and --ui adds the controls', () => {
  const dir = fixture()
  const dry = adopt(dir, '--dry-run')
  assert.match(dry.stdout, /would add/)
  assert.equal(readFileSync(join(dir, 'web/app/globals.css'), 'utf8'), '@import "tailwindcss";\n')
  assert.equal(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), '# Demo\n\nRules.\n')
  assert.equal(readFileSync(join(dir, 'apple/Demo.xcodeproj/project.pbxproj'), 'utf8'), pbxproj)
  const ui = adopt(dir, '--ui', '--only', 'apple', '--target', 'Demo,DemoWidget')
  assert.equal(ui.status, 0, ui.stdout + ui.stderr)
  assert.deepEqual(targetsOf(readFileSync(join(dir, 'apple/Demo.xcodeproj/project.pbxproj'), 'utf8')).map((t) => t.products), [['SeferBrand', 'SeferUI'], [], ['SeferBrand', 'SeferUI']])
  assert.equal(readFileSync(join(dir, 'web/app/globals.css'), 'utf8'), '@import "tailwindcss";\n', '--only apple leaves the web alone')
})

test('brand adopt refuses an app with no theme, and says what is missing', () => {
  const dir = fixture()
  const r = spawnSync(process.execPath, [bin, 'adopt', 'nope', dir], { encoding: 'utf8' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /no app "nope"/)
  assert.ok(!existsSync(join(dir, 'web/node_modules/@seferdesign')))
})
