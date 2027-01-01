// The literal count: colors written as values, icons from other sets, sparkles icons and `·` separators, in an app's tracked source. `brand literals` runs it in an app's CI
// against a baseline, and scripts/sync-projects.mjs reports it for every project, so both read the same numbers. The ESLint rule
// (../eslint.js) reuses `colorLiterals`, so a string is a color literal by one definition everywhere.
//
// A line is not counted when it says why a literal stays: `brand-allow` in a comment on it or in a comment line just above (a data color such as a
// client's), or the ESLint disable comment for the rule (`no-color-literals`), so one comment silences the lint and the count.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

export const KINDS = ['web', 'apple']
/** The marker that keeps a line out of the count. */
export const ALLOW = /brand-allow|no-color-literals/

// ---------------------------------------------------------------- what a color literal is

const FUNCTION_COLOR = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]/gi
const HEX = /(?<![\w&#])#([0-9a-f]{3,8})(?![\w-])/gi
const SHORT_CONTEXT = /(?:^|[\s:,(['"`])$/

/** Three or four digits are a color only when they could not be a number: `#fff`, `#a1b`, `#000`, not an issue number (`#123`) or a
 *  fragment link. Six and eight digits (`#1a2b3c`, `#1a2b3c80`) always are. */
function isHex(digits) {
  if (digits.length === 6 || digits.length === 8) return true
  if (digits.length !== 3 && digits.length !== 4) return false
  return /[a-f]/i.test(digits) || /^(\d)\1+$/.test(digits)
}

// Tailwind's own palette (`text-teal-600`, `dark:hover:bg-red-500/20`), which skips the roles as a hex value does.
const PALETTE_CLASS = /(?<![\w-])(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|inset-ring|inset-shadow|outline|fill|stroke|from|via|to|shadow|drop-shadow|decoration|divide|accent|caret|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)|white|black)(?![\w-])/g

/** The color literals in a piece of text: hex colors (`#fff`, `#1A2B3C`, `#1a2b3c80`) and color functions with numbers in them
 *  (`rgb(0 0 0 / 50%)`, `hsl(210, 40%, 50%)`, `oklch(0.5 0.1 200)`). `rgb(var(--x))` and `hsl(${h} 50% 50%)` take their value from a role or
 *  data, so they are not literals. A class from Tailwind's palette (`text-teal-600`, `bg-black`) is one too. */
export function colorLiterals(text) {
  const found = []
  for (const m of text.matchAll(HEX)) {
    if (!isHex(m[1])) continue
    // A 3 or 4 digit hex in a selector (`#fade {`) is an id; only a value (after `:`, `,`, `(`, a quote, a space) counts, and not before `{`.
    if (m[1].length <= 4 && (!SHORT_CONTEXT.test(text.slice(0, m.index)) || /^\s*[{.[>+~]/.test(text.slice(m.index + m[0].length)))) continue
    found.push(m[0])
  }
  for (const m of text.matchAll(FUNCTION_COLOR)) found.push(m[0].replace(/\(\s*[\d.]$/, '(…)'))
  for (const m of text.matchAll(PALETTE_CLASS)) found.push(m[0])
  return found
}

// ---------------------------------------------------------------- what each kind of client counts

const OTHER_ICONS = /(?:from|require\()\s*['"](?:react-icons|@heroicons|@radix-ui\/react-icons|@tabler\/icons|@fortawesome|@phosphor-icons|@mui\/icons-material|bootstrap-icons|feather-icons|iconoir)/
// A color made from written values (`Color(red: 0.1, …)`, `Color(hex: "#ff0000")`, `Color(hex: client.color ?? "#888888")`), a system hue or
// a hex number. A color made from data (`Color(hex: client.color)`, `Color(red: rgb.r, …)`) is not one.
const SWIFT_COLOR = /\b(?:Color|NSColor|UIColor)\(\s*(?:\.\w+\s*,\s*)?(?:(?:red|hue|white):\s*[\d.]|hex:\s*(?:\d|[^()\n]*"#?[0-9A-Fa-f]{3,8}"))|\bColor\.(?:red|orange|yellow|green|mint|teal|cyan|blue|indigo|purple|pink|brown)\b|\b0x[0-9A-Fa-f]{6}\b/
// SwiftUI's and AppKit's plain white and black (`.white`, `Color.black`). `.black` as a font weight is not one.
const SWIFT_NAMED = /(?<![Ww]eight\(|[Ww]eight:\s?|[Ww]eight = )(?:\b(?:Color|NSColor|UIColor))?(?<![\w)\]])\.(?:white|black)\b|\b(?:Color|NSColor|UIColor)\.(?:white|black)\b/
// A system font at a written size skips the type scale (`.system(size: 13)`, `NSFont.systemFont(ofSize: 13)`). A computed size is not one.
const SYSTEM_FONT = /\.system\(size:\s*\d|\b(?:monospacedSystemFont|monospacedDigitSystemFont|boldSystemFont|systemFont)\(ofSize:\s*\d/
const SF_SYMBOL = /\bsystem(?:Name|Image|SymbolName)\s*:/
// The sparkles icon says nothing about what a control does (guidelines/ux.md): Lucide's component, or its name as a string.
const SPARKLES = /\b(?:Sparkles?|IconSparkles?|SparklesIcon)\b|["']sparkles?["']/
// Facts joined with a middle dot rather than laid out (guidelines/ux.md).
const DOT = /\u00b7|\\u00b7|&middot;/i

export const RULES = {
  web: {
    files: /\.(?:css|scss|js|jsx|mjs|cjs|ts|tsx|mts)$/,
    skip: /(?:^|\/)(?:public|test|tests|__tests__|e2e|cache|node_modules|\.next|dist|build|out)\//,
    skipFile: /\.min\.|\.d\.ts$|\.(?:test|spec)\.[a-z]+$/,
    counts: {
      'colors': (line) => colorLiterals(line).length > 0,
      'other icon sets': (line) => OTHER_ICONS.test(line),
      'sparkles icons': (line) => SPARKLES.test(line),
      'separator dots': (line) => DOT.test(line),
    },
  },
  apple: {
    files: /\.swift$/,
    skip: /(?:^|\/)(?:Generated|\.build|build|[^/]*Tests)\//,
    skipFile: /Tests?\.swift$/,
    counts: {
      'colors': (line) => SWIFT_COLOR.test(line) || SWIFT_NAMED.test(line),
      'system fonts': (line) => SYSTEM_FONT.test(line),
      'SF Symbols': (line) => SF_SYMBOL.test(line),
      'sparkles icons': (line) => SPARKLES.test(line),
      'separator dots': (line) => DOT.test(line),
    },
  },
}

/** A whole-line comment is prose (its `#fff` is an example), not code. */
const isComment = (line) => /^\s*(?:\/\/|\/\*|\*)/.test(line)

/** Where a client's literals are: [{ category, file, line, text }] in the tracked and untracked-but-not-ignored files under `dir`.
 *  `kind` is "web" or "apple". Needs a git checkout (it is what skips node_modules and anything ignored). */
export function findLiterals(dir, kind) {
  const rules = RULES[kind]
  if (!rules) throw new Error(`Unknown kind "${kind}" (${KINDS.join(' or ')})`)
  let listed
  try {
    listed = execFileSync('git', ['-C', dir, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', '.'], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) {
    throw new Error(`${dir} is not in a git checkout (the count reads git's list of files): ${(e.stderr || e.message).toString().trim()}`)
  }
  const found = []
  for (const file of listed.split('\0').filter(Boolean)) {
    if (!rules.files.test(file) || rules.skip.test(file) || rules.skipFile.test(file)) continue
    let text
    try { text = readFileSync(join(dir, file), 'utf8') } catch { continue }
    if (text.includes('\0')) continue
    const lines = text.split('\n')
    lines.forEach((line, i) => {
      if (isComment(line) || ALLOW.test(line) || (i > 0 && isComment(lines[i - 1]) && ALLOW.test(lines[i - 1]))) return
      for (const [category, matches] of Object.entries(rules.counts)) {
        if (matches(line)) found.push({ category, file, line: i + 1, text: line.trim().slice(0, 140) })
      }
    })
  }
  return found
}

/** { category: number } for every category of the kind, zeros included. */
export function tally(found, kind) {
  const counts = Object.fromEntries(Object.keys(RULES[kind].counts).map((category) => [category, 0]))
  for (const { category } of found) counts[category]++
  return counts
}

export const countLiterals = (dir, kind) => tally(findLiterals(dir, kind), kind)

// ---------------------------------------------------------------- the baseline

/** How `counts` stand against `baseline` ({ category: allowed }; a missing category allows none). */
export function compareToBaseline(counts, baseline = {}) {
  const rows = Object.entries(counts).map(([category, count]) => {
    const allowed = baseline[category] ?? 0
    return { category, count, allowed, status: count > allowed ? 'over' : count < allowed ? 'under' : 'ok' }
  })
  return { rows, over: rows.filter((r) => r.status === 'over'), under: rows.filter((r) => r.status === 'under') }
}

/** The baseline after `--update`: each category drops to its new count; a category that has none yet starts at its count; none is raised. */
export function lowerBaseline(counts, baseline = {}) {
  return Object.fromEntries(Object.entries(counts).map(([category, count]) => [category, Math.min(count, baseline[category] ?? count)]))
}
