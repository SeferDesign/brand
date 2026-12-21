#!/usr/bin/env node
// Copies the guidelines, logos and app icons next to the npm package before it is packed (`prepack`): a package can only
// ship files inside its own folder, and these live at the root of the repo. The copies are not committed.
import { cpSync, rmSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './tokens.mjs'

const pkg = join(root, 'packages/npm')
const keep = (path) => /\.(svg|png|md)$/.test(path) || !/\.[a-z]+$/i.test(path) // folders, and the files an app imports
for (const dir of ['guidelines', 'images']) rmSync(join(pkg, dir), { recursive: true, force: true })
mkdirSync(join(pkg, 'images'), { recursive: true })
cpSync(join(root, 'guidelines'), join(pkg, 'guidelines'), { recursive: true })
cpSync(join(root, 'images/icons'), join(pkg, 'images/icons'), { recursive: true, filter: (s) => !/\/apple(\/|$)/.test(s) && keep(s) })
cpSync(join(root, 'images/logo'), join(pkg, 'images/logo'), { recursive: true, filter: keep })
