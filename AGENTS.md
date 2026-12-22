## What this is
- The shared style for every Sefer Design Co. app: one token file, an npm package (`@seferdesign/brand`) and a Swift package (`SeferBrand`) built from it, the shared UI controls (`@seferdesign/ui` for the web, `SeferUI` for Apple), plus shared guidelines, logos and app icons. `README.md` is the map and `docs/` the usage; this file is the rules for working here.

## Source of truth
- `tokens/tokens.json` holds every color, size, radius and motion value. Change it, then run `npm run build`; commit the result.
- Everything under `packages/` that `npm run build` writes (`npm/dist/`, `apple/Sources/SeferBrand/Generated/`, `figma/`, `doop/`) is generated, as are the test-build icons (`images/icons/*-test*.svg`, `images/icons/apple/*/IconTest.icon`, from `scripts/test-icons.mjs`). Never edit it by hand; `npm run check` (and CI) fails when it is stale.
- `guidelines/` is written by hand and shared by every app (index in `guidelines/README.md`). An app's own `AGENTS.md` points at it instead of copying it. `packages/doop/guidelines.md` is built from it and must stay under Doop's 24,000 characters. Where a guideline and the tokens disagree, the tokens win.
- A new app: `guidelines/brand.md` ("A new app").

## Layout
- The brand (`tokens/`, `guidelines/`, `images/`, business cards) and the build (`scripts/`, `test/`) are at the root. Each output is a folder in `packages/`: `npm`, `ui`, `apple`, `figma`, `doop`. Only `Package.swift` stays at the root, because SwiftPM reads a remote package's manifest there; it points into `packages/apple`.
- `packages/npm/bin/` (the `brand` command: `adopt`, the Lucide catalog, AccentColor, `literals`) is written by hand; the catalog's logic is in `bin/lib.mjs` (tested in `test/apple-assets.test.mjs`), `adopt` is `bin/adopt.mjs` with `bin/xcode.mjs` (the `.pbxproj`) and `bin/swift.mjs` (Swift source), tested in `test/adopt.test.mjs`. They read only `dist/tokens.json` and `dist/swift-symbols.json` (generated from the Swift sources, so which symbols need `import SeferBrand` cannot drift), so a token or public Swift symbol it needs goes through `npm run build`. Nothing in `bin/` imports outside Node, because it runs from an app's `npx`.
- `packages/npm/bin/literals.mjs` is the one definition of a literal (a color value, an icon from another set): `brand literals` (apps' CI), `scripts/sync-projects.mjs` and the ESLint rule (`packages/npm/eslint.js`) all read it, and `packages/npm/stylelint.js` forbids the same in CSS. Change a pattern there and in `test/literals.test.mjs`, never in a second copy. These files import nothing outside Node, and ESLint and Stylelint stay the app's own (no dependency).
- `packages/npm` ships files from the root (guidelines, logos, icons) by copying them in on `prepack` (`scripts/pack-assets.mjs`); the copies are git-ignored.

## Checks
- `npm run check` and `npm test` (node:test, includes WCAG contrast of every theme and mode). `swift test` for the Swift package. CI has no Mac, so run `swift test` and `swift build --target SeferBrand -Xswiftc -application-extension` before merging a Swift change.
- Every text pair in every theme clears 4.5:1; there are no exceptions in the test.

## Keep both packages in step
- A token or role added for one platform goes to both, or `docs/` says why not. Web and Apple use the same names (`primary` is the app accent on both).
- The Swift package needs iOS 27 and macOS 27; don't add support for older systems.

## The shared controls
- `packages/ui` (`@seferdesign/ui`) and `packages/apple/Sources/SeferUI` (`SeferUI`) are written by hand, not generated. A control goes to both, with the same name and behavior (`guidelines/interface.md` lists them), or `docs/controls.md` says why not. An app deletes its own copy when it adopts one.
- React, Radix and lucide-react are peer dependencies of `packages/ui` only: `@seferdesign/brand` and `SeferBrand` never import them, and `SeferUI` depends on `SeferBrand` and nothing else. A control takes its colors from roles (Tailwind classes such as `bg-popover`, `BrandTheme` in Swift), never a literal; one that needs a role the tokens lack gets the role added in the same pull request.
- Nothing app-specific goes in (no `@/` alias, no framework import, no API call, no task or client types): the control takes its data as props. Keep the two packages free of each other's app's names.
- One tag, one version: a UI-only change still bumps the shared version (`npm run release` writes it to both npm packages).

## Projects that use this
- `projects.json` lists them; `scripts/sync-projects.mjs` and the `/brand-sync` skill (`.claude/skills/brand-sync/`) roll a release out. Add a project there when it adopts the package. A sync never edits this repo: a missing token or a new app theme is changed here, released, and then synced. `brand adopt` (`npm run adopt -- <app> <dir>`) does the mechanical first adoption of a project; it writes only to that project.

## Icons
- Lucide only, never an SF Symbol (`guidelines/icons.md`). This repo does not carry the icons; `tokens.json` only names the set, and each app brings its own. Don't add icon files here.

## Figma and Doop
- Neither reads this repo, so they get generated files, not copies of the values: `packages/figma/sync.js` (Figma variables, run with the Figma MCP's `use_figma`) and `packages/doop/` (`create_tokens` batches and a `set_guidelines` style guide). Change the tokens or guidelines, rebuild, and re-apply them; don't edit a Figma file or Doop canvas to be the source.
- The brand identity and app icon designs live in a Doop canvas (linked in the README). It has its own token names, which differ from the shadcn-style roles here, so map them rather than adding ours beside them.

## Public repo
- Nothing private goes in tracked files: no emails, account ids, hostnames of private systems or secrets.
- Releases are git tags, cut with `npm run release` (`docs/maintaining.md`, "Releasing"; `RELEASING.md` for the npmjs.org setup). The version is the date, `YEAR.MONTH.N`, worked out by the script, never typed. Don't tag, push a tag or publish unless asked. Don't run `npm run sync -- --apply` or `/brand-sync` unless asked: they change other projects.
