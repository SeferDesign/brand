// The ESLint rule that keeps color literals out of an app's JavaScript, as a flat-config block. No dependency: ESLint is the app's own.
//
//   import { brandLiterals } from '@seferdesign/brand/eslint'
//
//   export default [
//     // ...the app's own blocks
//     brandLiterals({ files: ['web/**/*.{js,jsx,mjs}'], allow: ['#ffffff'], ignores: ['web/lib/palette.js'] }),
//   ]
//
// `brand/no-color-literals` reports a string (or template) with a hex color (`#fff`, `#1a2b3c`, `#1a2b3c80`) or a color function with numbers in
// it (`rgb(0 0 0 / 50%)`, `hsl(210 40% 50%)`, `oklch(...)`): a color is a role (`var(--primary)`, `bg-muted`), never a value. `rgb(var(--x))` and
// `hsl(${h} 50% 50%)` take their value from a role or from data, so they pass. Where a literal is right (a client's own color, a palette the user
// picks from), say why on that line: `// eslint-disable-next-line brand/no-color-literals -- a client's color`. A whole file of data goes in
// `ignores`, a value that is allowed everywhere in `allow`. `brand literals` (the `brand` command) counts the same literals for CI.
import { colorLiterals } from './bin/literals.mjs'

const normalize = (value) => value.trim().toLowerCase()

export const noColorLiterals = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow color values written as literals: a color is a brand role.' },
    schema: [{ type: 'object', properties: { allow: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: {
      literal: '"{{value}}" is a color literal. Use a brand role (var(--primary), bg-muted, theme.mutedForeground), or add the role to the tokens in the brand repo. A color that is data: say so in a disable comment.',
    },
  },
  create(context) {
    const allowed = new Set((context.options[0]?.allow ?? []).map(normalize))
    const check = (node, text) => {
      for (const value of colorLiterals(text)) {
        if (!allowed.has(normalize(value))) context.report({ node, messageId: 'literal', data: { value } })
      }
    }
    return {
      Literal(node) { if (typeof node.value === 'string') check(node, node.value) },
      TemplateElement(node) { check(node, node.value.cooked ?? node.value.raw) },
    }
  },
}

export const plugin = { meta: { name: '@seferdesign/brand' }, rules: { 'no-color-literals': noColorLiterals } }

/** A test file or a fixture is data, not the app's look; these are skipped unless `ignores` says otherwise. */
export const defaultIgnores = ['**/*.{test,spec}.*', '**/test/**', '**/tests/**', '**/__tests__/**', '**/e2e/**']

/**
 * @param {object} [options]
 * @param {string[]} [options.files] Which files the rule applies to (default: every JS, JSX and TypeScript file).
 * @param {string[]} [options.ignores] Files that hold data colors, added to the test files skipped by default.
 * @param {string[]} [options.allow] Color values that are allowed everywhere (compared without case).
 * @param {'error'|'warn'} [options.level] How a literal is reported (default: error).
 */
export function brandLiterals({ files = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts}'], ignores = [], allow = [], level = 'error' } = {}) {
  return {
    name: '@seferdesign/brand/literals',
    files,
    ignores: [...defaultIgnores, ...ignores],
    plugins: { brand: plugin },
    rules: { 'brand/no-color-literals': [level, { allow }] },
  }
}

export default brandLiterals
