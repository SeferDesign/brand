// Reading and editing an Xcode project's package references: how a project asks for the brand's Swift package, and (for `brand adopt`)
// adding the package and linking its products to a target. Pure functions on the text of `project.pbxproj`, so the command, the sync
// script and the tests share them. Nothing here imports outside Node.
//
// A project file is a text format with one entry per object, in sections (`/* Begin PBXNativeTarget section */`). Adding a package takes
// five small edits, the ones Xcode makes itself when "Add Package Dependency" is used: the package reference, a product dependency and a
// build file per product and target, the target's list of dependencies, and its Frameworks build phase.
import { createHash } from 'node:crypto'

export const BRAND_URL_PATTERN = /repositoryURL = "[^"]*github\.com[/:]SeferDesign\/brand(\.git)?"/i
export const BRAND_REPOSITORY = 'https://github.com/SeferDesign/brand.git'

const REF_BLOCK = /(\t\t\w+ \/\* XCRemoteSwiftPackageReference "[^"]+" \*\/ = \{\n)([\s\S]*?)(\n\t\t\};)/g

// ---------------------------------------------------------------- how a project asks for the package

/** How an Xcode project asks for the SeferBrand package: `{ kind, version }`, or null when it does not. */
export function xcodeRef(pbxproj) {
  for (const [, , body] of pbxproj.matchAll(REF_BLOCK)) {
    if (!BRAND_URL_PATTERN.test(body)) continue
    return { kind: /kind = (\w+);/.exec(body)?.[1] ?? null, version: /minimumVersion = ([\d.]+);/.exec(body)?.[1] ?? null }
  }
  return null
}

/** The project file with the brand package's `minimumVersion` set. Anything else about the reference is left alone. */
export function setXcodeRef(pbxproj, version) {
  let changed = false
  const out = pbxproj.replace(REF_BLOCK, (all, head, body, tail) => {
    if (!BRAND_URL_PATTERN.test(body) || !/minimumVersion = [\d.]+;/.test(body)) return all
    changed = true
    return head + body.replace(/minimumVersion = [\d.]+;/, `minimumVersion = ${version};`) + tail
  })
  return changed ? out : null
}

// ---------------------------------------------------------------- reading targets

const sectionPattern = (name) => new RegExp(`/\\* Begin ${name} section \\*/\\n([\\s\\S]*?)/\\* End ${name} section \\*/\\n`)
const section = (text, name) => sectionPattern(name).exec(text)?.[1] ?? null
const unquote = (s) => s.replace(/^"(.*)"$/, '$1')

/** Every object of a multi-line section: `{ id, name, body }`, `body` being the text from `isa` to the closing brace. */
function objects(text, name) {
  const body = section(text, name)
  if (body === null) return []
  return [...body.matchAll(/^\t\t(\w{24}) \/\* (.*?) \*\/ = \{\n([\s\S]*?)\n\t\t\};$/gm)].map((m) => ({ id: m[1], name: m[2], body: m[3] }))
}

const listOf = (body, key) => {
  const m = new RegExp(`\\t\\t\\t${key} = \\(\\n([\\s\\S]*?)\\t\\t\\t\\);`).exec(body)
  return m ? [...m[1].matchAll(/(\w{24})/g)].map((x) => x[1]) : null
}

/** The native targets of a project: name, product type (`application`, `app-extension`, `bundle.unit-test`...) and the list of products it links. */
export function targetsOf(pbxproj) {
  const dependencies = new Map(objects(pbxproj, 'XCSwiftPackageProductDependency').map((o) => [o.id, /productName = (\w+);/.exec(o.body)?.[1]]))
  const phases = new Map(objects(pbxproj, 'PBXFrameworksBuildPhase').map((o) => [o.id, o]))
  return objects(pbxproj, 'PBXNativeTarget').map((o) => {
    const frameworks = (listOf(o.body, 'buildPhases') ?? []).find((id) => phases.has(id)) ?? null
    return {
      id: o.id,
      name: unquote(/\n\t\t\tname = (.*?);/.exec('\n' + o.body)?.[1] ?? o.name),
      type: unquote(/productType = (.*?);/.exec(o.body)?.[1] ?? '').replace('com.apple.product-type.', ''),
      frameworks,
      products: (listOf(o.body, 'packageProductDependencies') ?? []).map((id) => dependencies.get(id)).filter(Boolean),
    }
  })
}

// ---------------------------------------------------------------- editing

const ALL_IDS = /\b[0-9A-F]{24}\b/g

/** A 24-digit id, the same one for the same `seed` (so the edit is repeatable and testable), and not one the file already has. */
function idFor(seed, used) {
  let id = createHash('sha1').update(seed).digest('hex').slice(0, 24).toUpperCase()
  for (let n = 1; used.has(id); n++) id = createHash('sha1').update(`${seed}#${n}`).digest('hex').slice(0, 24).toUpperCase()
  used.add(id)
  return id
}

/** The section `name`, made if the project has none: sections are in alphabetical order, so it goes before the first one that sorts after it. */
function ensureSection(text, name) {
  if (sectionPattern(name).test(text)) return text
  const empty = `/* Begin ${name} section */\n/* End ${name} section */\n`
  const later = [...text.matchAll(/\/\* Begin (\w+) section \*\/\n/g)].find((m) => m[1] > name)
  if (later) return text.slice(0, later.index) + empty + '\n' + text.slice(later.index)
  const end = text.lastIndexOf('\t};\n\trootObject')
  if (end < 0) throw new Error('This is not an Xcode project file (no rootObject).')
  return text.slice(0, end) + '\n' + empty + text.slice(end)
}

/** `entry` (already indented) at the end of the section `name`. */
function addEntry(text, name, entry) {
  text = ensureSection(text, name)
  const end = `/* End ${name} section */`
  const at = text.indexOf(end)
  return text.slice(0, at) + entry + text.slice(at)
}

/** Edits one object of a section: `edit(body)` returns the new text of the object. */
function editObject(text, name, id, edit) {
  const re = new RegExp(`(\\t\\t${id} /\\* .*? \\*/ = \\{\\n)([\\s\\S]*?)(\\n\\t\\t\\};)`)
  const m = re.exec(text)
  if (!m) throw new Error(`No ${name} ${id} in the project file.`)
  return text.slice(0, m.index) + m[1] + edit(m[2]) + m[3] + text.slice(m.index + m[0].length)
}

/** `line` at the end of the list `key` of an object's body; the list is made (before `before`) when it is missing. */
function appendToList(body, key, line, before) {
  const re = new RegExp(`(\\t\\t\\t${key} = \\(\\n[\\s\\S]*?)(\\t\\t\\t\\);)`)
  if (re.test(body)) return body.replace(re, (_, head, tail) => `${head}\t\t\t\t${line},\n${tail}`)
  const at = body.search(before)
  if (at < 0) throw new Error(`Cannot add ${key}: no place to put it.`)
  return `${body.slice(0, at)}\t\t\t${key} = (\n\t\t\t\t${line},\n\t\t\t);\n${body.slice(at)}`
}

const REMOTE = 'XCRemoteSwiftPackageReference "brand"'

/**
 * Adds the brand package to an Xcode project and links `products` ("SeferBrand", and "SeferUI" for an app that uses the controls) to the
 * targets named in `targets`. A package reference the project already has is kept as it is (its version is `brand sync`'s to move), and a
 * product a target already links is left alone, so running it twice changes nothing.
 * Returns `{ text, changed, linked: [{ target, product }], present: [...], missing: [target names the project does not have] }`.
 */
export function addBrandPackage(pbxproj, { version, products = ['SeferBrand'], targets }) {
  if (!/^\/\/ !\$\*UTF8\*\$!/.test(pbxproj) || !/rootObject = \w{24}/.test(pbxproj)) throw new Error('This is not an Xcode project file.')
  let text = pbxproj
  const used = new Set(text.match(ALL_IDS))
  const all = targetsOf(text)
  const result = { linked: [], present: [], missing: targets.filter((t) => !all.some((a) => a.name === t)) }

  // the package reference
  const existing = objects(text, 'XCRemoteSwiftPackageReference').find((o) => BRAND_URL_PATTERN.test(o.body))
  let packageId = existing?.id
  const chosen = all.filter((t) => targets.includes(t.name))
  const needed = chosen.filter((t) => products.some((p) => !t.products.includes(p)))
  if (!packageId && needed.length) {
    packageId = idFor('XCRemoteSwiftPackageReference brand', used)
    text = addEntry(text, 'XCRemoteSwiftPackageReference',
      `\t\t${packageId} /* ${REMOTE} */ = {\n\t\t\tisa = XCRemoteSwiftPackageReference;\n\t\t\trepositoryURL = "${BRAND_REPOSITORY}";\n\t\t\trequirement = {\n\t\t\t\tkind = upToNextMajorVersion;\n\t\t\t\tminimumVersion = ${version};\n\t\t\t};\n\t\t};\n`)
    // the project lists its packages
    const project = /\t\t(\w{24}) \/\* Project object \*\/ = \{\n/.exec(text)
    if (!project) throw new Error('No project object in the project file.')
    text = editObject(text, 'PBXProject', project[1], (body) =>
      appendToList(body, 'packageReferences', `${packageId} /* ${REMOTE} */`, /\t\t\t(?:preferredProjectObjectVersion|productRefGroup|projectDirPath|projectRoot|targets) = /))
  }

  for (const target of chosen) {
    for (const product of products) {
      if (target.products.includes(product)) { result.present.push({ target: target.name, product }); continue }
      if (!target.frameworks) { result.missing.push(`${target.name} (no Frameworks build phase)`); continue }
      const dependency = idFor(`XCSwiftPackageProductDependency ${target.name} ${product}`, used)
      const buildFile = idFor(`PBXBuildFile ${target.name} ${product}`, used)
      text = addEntry(text, 'XCSwiftPackageProductDependency',
        `\t\t${dependency} /* ${product} */ = {\n\t\t\tisa = XCSwiftPackageProductDependency;\n\t\t\tpackage = ${packageId} /* ${REMOTE} */;\n\t\t\tproductName = ${product};\n\t\t};\n`)
      text = addEntry(text, 'PBXBuildFile', `\t\t${buildFile} /* ${product} in Frameworks */ = {isa = PBXBuildFile; productRef = ${dependency} /* ${product} */; };\n`)
      text = editObject(text, 'PBXFrameworksBuildPhase', target.frameworks, (body) => appendToList(body, 'files', `${buildFile} /* ${product} in Frameworks */`, /\t\t\trunOnlyForDeploymentPostprocessing = /))
      text = editObject(text, 'PBXNativeTarget', target.id, (body) => appendToList(body, 'packageProductDependencies', `${dependency} /* ${product} */`, /\t\t\tproductName = /))
      result.linked.push({ target: target.name, product })
    }
  }
  return { ...result, text, changed: text !== pbxproj }
}
