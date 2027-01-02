// Tokens and guidelines in the shape Doop takes them: `create_tokens` batches (one per theme, light as the default and dark as a theme)
// and one style guide for `set_guidelines`. Doop cannot read Figma variables or this repo, so an agent applies these to a canvas.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root, source, themes, themedApps, roleNames, themeNames } from './tokens.mjs'

const px = (n) => `${n}px`

function tokensFor(name) {
  const { app, company } = source
  const t = themes[name]
  const tokens = []
  for (const role of roleNames) {
    tokens.push({ name: `--color-${role}`, type: 'color', value: t.light[role], themes: { dark: t.dark[role] }, description: source.roles[role].use })
  }
  for (const [k, v] of Object.entries(company.color)) {
    tokens.push({ name: `--color-company-${k}`, type: 'color', value: v, description: `The company's ${k}: seferdesign.com and print, not an app's chrome.` })
  }
  // smallest first, as Doop asks
  tokens.push({ name: '--radius-sm', type: 'radius', value: px(app.radius - 4) }, { name: '--radius-md', type: 'radius', value: px(app.radius - 2) }, { name: '--radius-lg', type: 'radius', value: px(app.radius) })
  tokens.push(
    { name: '--font-sans', type: 'fontFamily', value: app.font.sans, description: 'The apps: SF Pro through the system.' },
    { name: '--font-mono', type: 'fontFamily', value: app.font.mono },
    { name: '--font-company', type: 'fontFamily', value: company.font.sans, description: 'seferdesign.com and print.' },
  )
  for (const k of ['tiny', 'small', 'body', 'title']) tokens.push({ name: `--text-${k}`, type: 'fontSize', value: px(app.type[k].size) })
  return { theme: name, themes: ['dark'], tokens }
}

const GUIDE = ['brand', 'design', 'interface', 'ux', 'accessibility', 'icons']
// Sections about building an app, which a canvas has no use for and no room (Doop takes 24,000 characters).
const CODE_ONLY = ['A new app', 'Where an app gets them']
const forCanvas = (text) => text.split(/^(?=## )/m).filter((section) => !CODE_ONLY.some((title) => section.startsWith(`## ${title}\n`))).join('').trim()

function guide() {
  const body = GUIDE.map((f) => forCanvas(readFileSync(join(root, 'guidelines', `${f}.md`), 'utf8'))).join('\n\n---\n\n')
  const text = `# Sefer Design Co. style\n\nFrom @seferdesign/brand (the guidelines folder). Use the canvas's tokens as var(--name); a role below is the token \`--color-<role>\`.\n\n${body}\n`
  if (text.length > 24000) throw new Error(`The Doop style guide is ${text.length} characters; Doop takes 24,000. Shorten guidelines/ or drop a file from GUIDE in scripts/doop.mjs.`)
  return text
}

export function doopOutputs() {
  const out = {}
  for (const name of themeNames) out[`packages/doop/${name}.json`] = JSON.stringify(tokensFor(name), null, 2) + '\n'
  out['packages/doop/guidelines.md'] = guide()
  return out
}
