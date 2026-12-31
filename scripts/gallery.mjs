#!/usr/bin/env node
// Writes gallery/index.html: every control of @seferdesign/ui (test/gallery.jsx) on one static page, light or dark. Open it from disk.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The fixture and the controls as one script for a browser. */
export async function galleryScript() {
  const { outputFiles } = await build({
    entryPoints: [join(root, 'test/gallery.jsx')],
    bundle: true,
    write: false,
    format: 'iife',
    jsx: 'automatic',
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"development"' },
    alias: { '@seferdesign/brand': join(root, 'packages/npm/dist/index.js') },
  })
  return outputFiles[0].text
}

async function write() {
  const out = join(root, 'gallery')
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, 'gallery.js'), await galleryScript())
  writeFileSync(join(out, 'input.css'), [
    'tailwindcss',
    '../packages/npm/dist/css/theme.css',
    '../packages/npm/dist/css/tailwind.css',
    '../packages/ui/src/ui.css',
    '../packages/ui/src/shell.css',
  ].map((file) => `@import "${file}";`).join('\n') + '\n@source "../test/gallery.jsx";\n')
  execFileSync(join(root, 'node_modules/.bin/tailwindcss'), ['-i', join(out, 'input.css'), '-o', join(out, 'gallery.css')], { stdio: ['ignore', 'ignore', 'inherit'] })
  // `?theme=dark` (or light) picks one; without it the page follows the system.
  writeFileSync(join(out, 'index.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Controls</title>
<link rel="stylesheet" href="gallery.css">
<script>const theme = new URLSearchParams(location.search).get('theme'); if (theme) document.documentElement.dataset.theme = theme</script>
<body>
<p style="padding:1rem 1.5rem 0"><a href="?theme=light">Light</a> · <a href="?theme=dark">Dark</a></p>
<div id="root"></div>
<script src="gallery.js"></script>
`)
  console.log(join(out, 'index.html'))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await write()
