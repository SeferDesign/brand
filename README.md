# Sefer Design Co. Brand

The company's identity, and the style every Sefer Design Co. product shares: one token file, an npm package and a Swift package built from it, the shared UI controls for web and Apple, guidelines, logos and app icons.

The tokens (`tokens/tokens.json`) are the single source of truth. Everything under `packages/` that `npm run build` writes is generated from them.

## Quick start

An app's `AGENTS.md` points at the [guidelines](guidelines/README.md) instead of copying them. To bring an app onto the package:

```sh
cd ~/sites/sdc/<app>
npx @seferdesign/brand adopt <app>    # <app> is its name in the tokens (pm, doors, ...); --ui also takes the shared controls
```

It installs the dependency, wires the theme and writes the `AGENTS.md` section for a web app, an Apple app or both, then lists what is left to review. [docs/adopting.md](docs/adopting.md) has the details.

## Packages

| Package | What it is | Where | Usage |
| --- | --- | --- | --- |
| `@seferdesign/brand` | CSS, Tailwind v4, JS, the `brand` command, the ESLint rule and Stylelint config, plus the guidelines, logos and icons (no React) | `packages/npm/` | [web](docs/web.md) |
| `@seferdesign/ui` | The shared React controls, the page shell CSS and the jsx-a11y lint block | `packages/ui/` | [controls](docs/controls.md), [its README](packages/ui/README.md) |
| `SeferBrand` | `BrandTheme` colors, fonts, layout, motion and `Lucide` icon views (iOS 27 / macOS 27) | `packages/apple/` | [apple](docs/apple.md) |
| `SeferUI` | The same controls for SwiftUI | `packages/apple/` | [controls](docs/controls.md) |

The Swift manifest, `Package.swift`, stays at the repo root: SwiftPM reads a remote package's manifest there. One tag and one version cover all four.

## Docs

| Doc | What it covers |
| --- | --- |
| [docs/adopting.md](docs/adopting.md) | `brand adopt`: what it does and what is left for the review |
| [docs/style.md](docs/style.md) | The base and app themes, status colors, Lucide icons |
| [docs/web.md](docs/web.md) | Using the npm package: CSS, Tailwind, light and dark, JS |
| [docs/apple.md](docs/apple.md) | Using the Swift package: themes, the generated catalog and accent, widgets and extensions |
| [docs/controls.md](docs/controls.md) | The shared controls, web and Apple side by side |
| [docs/enforcing.md](docs/enforcing.md) | The ESLint rule, Stylelint config and `brand literals` count that keep literals out of an app |
| [docs/design-tools.md](docs/design-tools.md) | Figma variables and Doop tokens, generated from the tokens |
| [docs/maintaining.md](docs/maintaining.md) | Building, releasing and rolling a release out to the projects |
| [RELEASING.md](RELEASING.md) | The npmjs.org setup and what to do when a release fails |
| [AGENTS.md](AGENTS.md) | The rules for working in this repo |
| [guidelines/](guidelines/README.md) | How every app looks and behaves, shared by all of them |

## What is here

| What | Where |
| --- | --- |
| Brand identity and app icon designs (Doop canvas) | [doop.vpn.rsefer.com/c/oRkgxNbITs](https://doop.vpn.rsefer.com/c/oRkgxNbITs) |
| Brand identity (PDF) | `brand-identity.pdf` |
| App icons, one per app, dark and light, SVG; rounded, plus `-square` variants with square corners | `images/icons/` |
| Apple app icon bundles (`<app>/Icon.icon`), layered, for Xcode / Icon Composer | `images/icons/apple/` |
| Test-build icons, generated: `<app>-test.svg`, `-test-square.svg` and `<app>/IconTest.icon` ([when to use them](guidelines/brand.md)) | `images/icons/` |
| Logo wordmark: black and white, SVG, PNG, EPS, DST (embroidery) | `images/logo/wordmark/` |
| Logo icon: S monogram, square and rounded square marks, SVG, PNG | `images/logo/icon/` |
| Business card front and back, AI and PDF | `business-cards/` |
| Tokens: colors (light and dark), type, radius, motion, the icon set | `tokens/tokens.json` |
| Figma variables, generated from the tokens | `packages/figma/` |
| Doop tokens and a style guide, generated from the tokens and guidelines | `packages/doop/` |
| The projects that use the package, and the scripts that release and roll it out | `projects.json`, `scripts/`, `.claude/skills/brand-sync/` |

## Working here

Edit `tokens/tokens.json` (or a guideline), run `npm run build`, commit the result. `npm run check`, `npm test` and `swift test` verify it; [docs/maintaining.md](docs/maintaining.md) has the rest, including releases.
