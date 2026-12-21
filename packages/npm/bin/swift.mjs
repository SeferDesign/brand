// What `brand adopt` does to an Apple app's Swift source: `import SeferBrand` where a file uses its symbols, and `.brandTheme(.<app>)` on the
// root view of each scene. Pure functions on the text of one file; adopt.mjs reads and writes the files. Nothing here imports outside Node.

/**
 * The source with comments and the text of string literals blanked out (same length, so an index in one is an index in the other). What is
 * left is code, to look for a name or count braces in without being fooled by `"{"` or `// Brand`. A string's interpolation is code and stays.
 */
export function mask(src) {
  const out = src.split('')
  const n = src.length
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' ' }

  /** From the first quote or `#` of a string literal: blanks its text and returns the index after it. */
  function string(start) {
    let p = start
    let hashes = 0
    while (src[p] === '#') { hashes++; p++ }
    const multi = src.startsWith('"""', p)
    p += multi ? 3 : 1
    const close = '"'.repeat(multi ? 3 : 1) + '#'.repeat(hashes)
    const interpolation = '\\' + '#'.repeat(hashes) + '('
    let from = p
    while (p < n) {
      if (src.startsWith(interpolation, p)) {
        blank(from, p + interpolation.length)
        p = code(p + interpolation.length, true)
        from = p
      } else if (src[p] === '\\' && hashes === 0) p += 2
      else if (src.startsWith(close, p)) { blank(from, p); return p + close.length }
      else if (src[p] === '\n' && !multi) { blank(from, p); return p }
      else p++
    }
    blank(from, n)
    return n
  }

  /** Scans code from `p`; inside an interpolation it stops after the `)` that ends it. Returns the index where it stopped. */
  function code(p, inInterpolation = false) {
    let depth = 0
    while (p < n) {
      const c = src[p]
      if (c === '/' && src[p + 1] === '/') { const e = src.indexOf('\n', p); const end = e < 0 ? n : e; blank(p, end); p = end }
      else if (c === '/' && src[p + 1] === '*') {
        let level = 1
        let q = p + 2
        while (q < n && level) {
          if (src[q] === '/' && src[q + 1] === '*') { level++; q += 2 } else if (src[q] === '*' && src[q + 1] === '/') { level--; q += 2 } else q++
        }
        blank(p, q)
        p = q
      } else if (c === '"' || (c === '#' && /^#+"/.test(src.slice(p, p + 8)))) p = string(p)
      else if (c === '(') { depth++; p++ }
      else if (c === ')') { if (inInterpolation && depth === 0) return p + 1; depth--; p++ }
      else p++
    }
    return p
  }

  code(0)
  return out.join('')
}

/** The index of the bracket that closes the one at `open` in masked source, or -1. */
export function closing(masked, open) {
  const pairs = { '{': '}', '(': ')', '[': ']' }
  let depth = 0
  for (let i = open; i < masked.length; i++) {
    const c = masked[i]
    if (c === '{' || c === '(' || c === '[') depth++
    else if (c === '}' || c === ')' || c === ']') { depth--; if (depth === 0) return masked[i] === pairs[masked[open]] ? i : -1 }
  }
  return -1
}

// ---------------------------------------------------------------- imports

const IMPORT = /^[ \t]*(?:@\w+(?:\([^)]*\))?[ \t]+)*import[ \t]+(?:(?:struct|class|enum|protocol|func|var|let|typealias)[ \t]+)?([\w.]+)[ \t]*(?:\/\/.*)?$/

/**
 * Whether the code of a file uses what a Swift product declares: a type (`Lucide(`, `BrandTheme.pm`), a method it adds (`.brandTheme(`) or a
 * labelled initializer it adds to a SwiftUI type (`Button("Save", icon: "check")`). `symbols` is one module's entry of dist/swift-symbols.json.
 */
export function usesSymbol(masked, { types = [], members = [], inits = {} }) {
  if (types.length && new RegExp(`(?<![\\w.])(?:${types.join('|')})\\b`).test(masked)) return true
  if (members.length && new RegExp(`\\.(?:${members.join('|')})\\b`).test(masked)) return true
  return Object.entries(inits).some(([type, labels]) => labels.length && new RegExp(`(?<![\\w.])${type}\\s*\\((?:[^()]|\\([^()]*\\))*?\\b(?:${labels.join('|')})\\s*:`).test(masked))
}

/** The source with `import <module>` added, in alphabetical place among the file's imports (or after its header comment when it has none). */
export function addImport(src, module) {
  const lines = src.split('\n')
  const masked = mask(src).split('\n')
  const imports = []
  masked.forEach((line, i) => { const m = IMPORT.exec(line); if (m) imports.push({ i, module: m[1] }) })
  if (imports.some((m) => m.module === module)) return src
  const lineEnding = src.includes('\r\n') ? '\r' : ''
  const entry = `import ${module}${lineEnding}`
  if (imports.length) {
    const after = imports.find((m) => m.module.toLowerCase() > module.toLowerCase())
    if (after) lines.splice(after.i, 0, entry)
    else lines.splice(imports.at(-1).i + 1, 0, entry)
    return lines.join('\n')
  }
  // No import: put it after the leading comments (a file header), with a blank line before the code.
  let at = 0
  while (at < lines.length && /^\s*$/.test(masked[at])) at++ // comments are blank in the masked source
  lines.splice(at, 0, entry, '')
  return lines.join('\n')
}

// ---------------------------------------------------------------- the roots

const SCENES = ['WindowGroup', 'Window', 'Settings', 'MenuBarExtra', 'DocumentGroup', 'UtilityWindow']
const SCENE = new RegExp(`(?<![\\w.])(${SCENES.join('|')})\\b`, 'g')
const NOT_A_VIEW = /^(?:#|(?:if|switch|for|guard|let|var|return|while|do|defer)\b)/ // a directive or a statement, which a modifier cannot follow

/**
 * Where `.brandTheme(.<theme>)` goes in a SwiftUI `App`: after the last statement of the content closure of each scene (`WindowGroup`,
 * `Window`, `Settings`, `MenuBarExtra`, `DocumentGroup`) that does not have it yet. Returns `{ text, added, skipped }`: how many scenes it
 * changed, and the scenes it left for a person (a closure ending in an `if`, say), each as "Window at line 12".
 */
export function addBrandTheme(src, swiftName) {
  const modifier = `.brandTheme(.${swiftName})`
  const masked = mask(src)
  if (!/\bstruct\s+\w+\s*:\s*[\w\s,.]*\bApp\b/.test(masked)) return { text: src, added: 0, skipped: [], isApp: false }

  const edits = []
  const skipped = []
  for (const m of masked.matchAll(SCENE)) {
    // the scene's arguments, then its content closure (the first trailing closure: `MenuBarExtra { content } label: { label }`)
    let p = m.index + m[0].length
    while (/\s/.test(masked[p] ?? '')) p++
    if (masked[p] === '(') {
      const end = closing(masked, p)
      if (end < 0) continue
      p = end + 1
      while (/\s/.test(masked[p] ?? '')) p++
    }
    if (masked[p] !== '{') continue // `Settings` as a plain word, or a scene given its content as an argument
    const end = closing(masked, p)
    if (end < 0) continue
    const line = masked.slice(0, m.index).split('\n').length
    if (!/^[\s\S]*\S/.test(masked.slice(p + 1, end))) continue
    if (src.slice(p, end).includes('.brandTheme(')) continue

    // the last statement: the last line that starts at depth 0 and is not a continuation (`.modifier`, `)`, `}`, or after an operator)
    const bodyStart = p + 1
    const lines = masked.slice(bodyStart, end).split('\n')
    let depth = 0
    let statement = null
    let previous = ''
    lines.forEach((text, k) => {
      const trimmed = text.trim()
      const parameters = k === 0 && /^[\w\s,_()]+\bin$/.test(trimmed) // `file in` after the brace
      if (trimmed && !parameters && depth === 0 && !/^[.?:)}\]]/.test(trimmed) && !/[,+\-*/&|=<>?:]$/.test(previous)) statement = { k, text: trimmed }
      for (const c of text) { if ('{(['.includes(c)) depth++; else if ('})]'.includes(c)) depth-- }
      if (trimmed && !parameters) previous = trimmed
    })
    if (!statement) continue
    if (NOT_A_VIEW.test(statement.text)) { skipped.push(`${m[1]} at line ${line}`); continue }

    const original = src.slice(bodyStart, end).split('\n')
    const indent = /^[ \t]*/.exec(original[statement.k])[0]
    const unit = indent.includes('\t') ? '\t' : '    '
    let last = end
    while (last > bodyStart && /\s/.test(src[last - 1])) last--
    edits.push({ at: last, text: `\n${indent}${unit}${modifier}` })
  }
  let text = src
  for (const e of edits.sort((a, b) => b.at - a.at)) text = text.slice(0, e.at) + e.text + text.slice(e.at)
  return { text, added: edits.length, skipped, isApp: true }
}
