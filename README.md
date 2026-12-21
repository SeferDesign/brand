# Sefer Design Co. Brand

The company's identity, and the style every Sefer Design Co. product shares: one token file, an npm package and a Swift package built from it, the shared UI controls for web and Apple, guidelines, logos and app icons.

## What is here

| What | Where |
| --- | --- |
| Brand identity and app icon designs (Doop canvas) | [doop.vpn.rsefer.com/c/oRkgxNbITs](https://doop.vpn.rsefer.com/c/oRkgxNbITs) |
| Brand identity (PDF) | `brand-identity.pdf` |
| App icons, one per app, dark and light, SVG; rounded, plus `-square` variants with square corners | `images/icons/` |
| Apple app icon bundles (`<app>/Icon.icon`), layered, for Xcode / Icon Composer | `images/icons/apple/` |
| Logo wordmark: black and white, SVG, PNG, EPS, DST (embroidery) | `images/logo/wordmark/` |
| Logo icon: S monogram, square and rounded square marks, SVG, PNG | `images/logo/icon/` |
| Business card front and back, AI and PDF | `business-cards/` |
| **Tokens**: colors (light and dark), type, radius, motion, the icon set; the single source of truth | `tokens/tokens.json` |
| **Guidelines**: how every app looks and behaves ([index](guidelines/README.md)) | `guidelines/` |
| npm package `@seferdesign/brand`: CSS, Tailwind v4, JS, the `brand` command (`brand adopt`, which brings an app onto the package in one command; an Apple app's Lucide catalog and `AccentColor.colorset`; and `brand literals`, the CI check for color and icon literals), the ESLint rule and Stylelint config that forbid them, plus the guidelines, logos and icons (no React) | `packages/npm/` |
| npm package `@seferdesign/ui`: the shared React controls (color picker, rich select, grouped menus, chips, filter bar, motion, theme switch), the page shell CSS and the jsx-a11y lint block | `packages/ui/` |
| Swift package, two products: `SeferBrand` (`BrandTheme` colors, fonts, layout, motion, `Lucide` icon views) and `SeferUI` (the same controls for SwiftUI) | `packages/apple/` (its manifest, `Package.swift`, stays at the root: SwiftPM reads it there) |
| The projects that use the package, and the scripts that release it and roll it out | `projects.json`, `scripts/release.mjs`, `scripts/sync-projects.mjs`, `.claude/skills/brand-sync/`; how a release is made and npmjs.org is set up: [RELEASING.md](RELEASING.md) |
| Figma variables, generated from the tokens | `packages/figma/` |
| Doop tokens and a style guide, generated from the tokens and guidelines | `packages/doop/` |

## How the style is built

There are two layers. The **base** theme is what every app shares: neutrals, status colors, radius, fonts and motion, with ink as `primary`. An **app** theme changes only its accent (`apps.<app>.theme`), and `primary` is that accent. Role names follow shadcn/Tailwind (`background`, `muted-foreground`, `sidebar-primary`). The company's own palette (`company`) is for seferdesign.com and print, not for an app's chrome. The reasons and rules are in [guidelines/design.md](guidelines/design.md).

## Using it in an app

An app's `AGENTS.md` points at the [guidelines](guidelines/README.md) instead of copying them (the snippet is in the index).

### Adopting it: one command, then a review

```sh
cd ~/sites/sdc/<app>
npx @seferdesign/brand adopt <app>          # <app> is its name in the tokens (pm, doors, ...); --ui also takes the shared controls
# until the first release is on npmjs.org: npx --package <release tarball URL> brand adopt <app> --from <the same URL>
```

It finds the app's clients itself and does the mechanical part of the two sections below, once and never twice (run it again and it lists what is already there; `--dry-run` shows the plan and changes nothing; it never commits):

| Client | What it does |
| --- | --- |
| Web (a Tailwind v4 stylesheet) | `npm install @seferdesign/brand` (in the right workspace; `--ui` adds `@seferdesign/ui`), and the `@import` lines for the theme and the roles after `@import "tailwindcss"` |
| Apple (an Xcode project) | The Swift package reference in the `.pbxproj`, `SeferBrand` linked to every application target (`--target` names others, such as a widget; `--ui` adds `SeferUI`), `import SeferBrand` in the files that use its symbols, and `.brandTheme(.<app>)` on the root view of each scene |
| Both | The "Brand and style" section in `AGENTS.md`, the one from the [guidelines index](guidelines/README.md) |

The app's theme must exist in the tokens first (a new app's accent is a decision: [guidelines/brand.md](guidelines/brand.md), "A new app"). What is left for the review is judgment, and the command ends by listing it: the app's own colors, fonts, icons and copies of shared controls giving way to roles, Lucide and `@seferdesign/ui` / `SeferUI`, then wiring `brand literals` into its CI. A widget or share extension is named in the output rather than linked, and a Swift scene whose content ends in an `if` is left for a person. From the brand repo, `npm run adopt -- <app> <dir>` runs the checkout's own copy (the way `/brand-sync` adopts a project).

### Web (npm, Tailwind v4)

```sh
npm install @seferdesign/brand
# until it is on npmjs.org, the release's tarball:
npm install https://github.com/SeferDesign/brand/releases/download/v0.1.0/seferdesign-brand-0.1.0.tgz
```

```css
@import "tailwindcss";
@import "@seferdesign/brand/css/pm";    /* the base theme and pm's accent; "@seferdesign/brand/css" is the base alone */
@import "@seferdesign/brand/tailwind";  /* bg-primary, text-muted-foreground, bg-company-black, and `dark:` that follows data-theme */
```

Light, dark or the system's: set `data-theme="light"` or `"dark"` on `<html>`; none follows the system. The cookie that keeps a person's choice (`themeCookie("pm")`, `themeOf`, `themeAttribute`, `themeCookieValue`) and `themeSample(mode, theme)`, a theme's roles in one mode for a Light and Dark preview, are in the package; the switch itself is `ThemeSwitch` in `@seferdesign/ui` (below). Without Tailwind, import the CSS files alone and use the variables (`var(--primary)`). From JS:

```js
import { colors, themes, company } from "@seferdesign/brand";
colors("pm", "dark").primary; // "#3ccfba"
```

Logos and icons: `@seferdesign/brand/images/icons/pm-dark.svg`, `.../images/logo/wordmark/logo.svg`. The guidelines ship too: `@seferdesign/brand/guidelines/design.md`.

### Apple (Swift package)

Requires iOS 27 and macOS 27 (Xcode 27, Swift tools 6.4); there is no support for older systems.

```swift
.package(url: "https://github.com/SeferDesign/brand.git", from: "0.1.0")
// target: .product(name: "SeferBrand", package: "brand")
```

```swift
import SeferBrand

ContentView().brandTheme(.pm)                       // tints controls and sets the theme in the environment

@Environment(\.brandTheme) private var theme
Text("Hi").foregroundStyle(theme.mutedForeground)   // follows light and dark
Text("Hi").font(BrandFont.title)
```

Outside a view (a menu bar item, a floating panel, a model), or to avoid an `@Environment` in every view, set the theme once and read it from `Brand`:

```swift
Brand.use(.pm)                                      // once, when the app starts
Text("Hi").foregroundStyle(Brand.mutedForeground)   // a role, anywhere
Lucide("bell", size: 14 * BrandFont.scale)          // sizes beside text grow 1.1x on iPhone and iPad
```

### Shared controls (web: `@seferdesign/ui`, Apple: `SeferUI`)

The controls that [guidelines/interface.md](guidelines/interface.md) says every app builds the same way ship here, so an app imports them instead of writing its own: a color picker (swatches, none, any color, hex), the rich select / rich menu picker with its source-logo, color-dot and avatar marks, the grouped menu wrapper (skips empty groups, never doubles a divider), Hairline, capsule Chip, GroupStrip and FilterBar, the arrival motion, the light / dark / system `ThemeSwitch`, and the basic components every app uses (`Button`, `Badge`, `Alert`, `Card`, `Empty`, `Table`, `Tabs`, `Textarea`, `Kbd`, `Skeleton`, `Spinner`, `Toaster`, `PageHeading`). The web package also has the page shell's CSS (page and section headings, form fields, a list of task rows: `@seferdesign/ui/shell`) and the shared jsx-a11y lint block (`@seferdesign/ui/eslint`). The controls are drawn with the roles above, so they follow the app's theme.

```sh
npm install @seferdesign/ui   # React, Radix and lucide-react are its peer dependencies; @seferdesign/brand itself has no React
```

```swift
// the app target links SeferUI next to SeferBrand; an app that wants only the style links SeferBrand alone
// target: .product(name: "SeferUI", package: "brand")
import SeferUI

ColorField(hex: $hex)
RichMenuPicker(selection: $source, options: [.init("github", "GitHub", mark: .source("github")), .init("acme", "Acme", mark: .color(.blue))])
```

The web package's names, install and Tailwind setup are in [packages/ui/README.md](packages/ui/README.md); the Apple twin of each control has the same name (`ColorPicker` is `ColorField`, `RichSelect` is `RichMenuPicker`, `DropdownMenuGroups` is `MenuGroups`). Four pieces are web only and have no Apple twin: the basic components (SwiftUI has its own `Button`, `GroupBox`, `Table`, `TabView` and `ProgressView`, drawn by `BrandTheme`; `PageHeading` is the screen's navigation title), `ThemeSwitch` (the cookie and `data-theme` are the web's; an Apple app keeps its own appearance setting), the shell CSS (class names, where SwiftUI has `BrandTheme` and `BrandLayout`) and the ESLint block. On Apple, source logos come from the app's asset catalog (`LogoGitHub`, `LogoClickUp`, `LogoLinear`, `LogoJira`, `LogoBitbucket`), as the Lucide icons do.

### Widgets and share extensions

`SeferBrand` is safe in an app extension: it uses no API that extensions lack, and CI builds it with `-application-extension` (macOS and iOS). A widget or share extension target links the `SeferBrand` product like the app does, and gets the same roles, `BrandFont` sizes (`BrandFont.small`, `.tiny`, `.title`...) and status colors, in place of `Color.orange`, `.red` and system text styles. Two things differ in an extension, which is a process of its own: call `Brand.use(.pm)` in its entry point (or read `BrandTheme.pm` directly), because the theme the app set is not shared; and a target that draws `Lucide("bell")` needs the icon in its own asset catalog (build it with `brand lucide`, below, or share the app's catalog folder with the target). In a widget, an urgent or late mark is `danger` and work under way is `in-progress`.

### What an Apple app generates from the brand

An asset catalog and an accent color cannot ship inside a Swift package, so the npm package carries a `brand` command that writes them from the tokens. It needs only Node (the app's Lucide step already used npm).

```sh
npx @seferdesign/brand lucide icons.txt --out PM/Assets.xcassets/Lucide   # the Lucide catalog: one image set per name in the app's list
npx @seferdesign/brand accent pm --out PM/Assets.xcassets                  # AccentColor.colorset: the app's primary, light and dark
# until it is on npmjs.org: npx --package <release tarball URL> brand lucide ...
```

`icons.txt` is the app's own list of Lucide names (`plus-bold` is `plus` with a stroke of 3, `search-medium` 2.5, `heart-filled` filled in), and the catalog is built from the `lucide-static` in the tokens (`icons.staticVersion`); an icon that leaves the list leaves the catalog. `accent` takes the app's name in the tokens; an app with no theme yet gets the base's ink. Set the target's accent color name to `AccentColor` (Xcode's default) and the Mac takes its system accent and text caret from it. Both commands rewrite only what changed, so run them from a `make` target and commit the result.

### Status colors

A client's or project's status has three roles, in both packages: `status-active` (`theme.statusActive`, `bg-status-active`), `status-paused` and `status-done`. `Brand.status("paused")` (Swift) and `statusColor("paused", "pm", "dark")` (JS) pick the one for a status name; anything but active and paused is done. They are marks (a dot beside the label), not text.

### Icons: Lucide

Every app draws its icons from [Lucide](https://lucide.dev), never an SF Symbol. This repo does not carry them; it names the set and each app brings its own: `lucide-react` on the web (a peer dependency of `@seferdesign/ui`), and on Apple an asset catalog built from `lucide-static`, drawn by the package's `Lucide("bell")`, `Label("Title", icon: "bell")` and `Button("Title", icon: "bell") { }` (with `.menuIcons()` on a menu). Where each platform gets them and how to use them: [guidelines/icons.md](guidelines/icons.md).

### Enforcing it: no literals in an app's CI

"Use roles, never literals" is checked, not hoped for. Three pieces, all in `@seferdesign/brand` (no extra dependency; ESLint and Stylelint are the app's own):

- **ESLint** (JS, JSX, TS): `brand/no-color-literals` reports a hex color (`#fff`, `#1a2b3c`, `#1a2b3c80`) or a color function with numbers (`rgb(0 0 0 / 50%)`, `hsl()`, `oklch()`) in a string or template. `rgb(var(--x))`, `hsl(${h} 50% 50%)` and issue numbers like `#123` pass.

  ```js
  // eslint.config.js
  import { brandLiterals } from '@seferdesign/brand/eslint'
  export default [
    // ...the app's own blocks
    brandLiterals({ files: ['web/**/*.{js,jsx,mjs}'], allow: [], ignores: ['web/lib/palette.js'] }),
  ]
  ```

  Test files are skipped. A color that is data (a client's color, a palette the user picks from) is allowed one line at a time with `// eslint-disable-next-line brand/no-color-literals -- why`, a whole file of data goes in `ignores`, and a value allowed everywhere goes in `allow`.
- **Stylelint** (CSS): `extends: ['@seferdesign/brand/stylelint']` forbids hex, named colors and `rgb()`/`hsl()`/`oklch()`. `var(--role)`, `transparent` and `currentcolor` pass.
- **The count**, for web and Apple: `brand literals` counts the colors written as values (hex, `rgb()`, `Color(red:`, `Color(hex:`, `Color.orange`, `0xRRGGBB`) and the icons from other sets (`systemName:`, `systemImage:`, `react-icons`, ...) in the tracked source, and fails when a number is above its baseline. It is the same count `npm run sync` reports. It is also the Swift check, a script rather than SwiftLint rules, so there is nothing to install: it looks for `Color(red:`, `Color(hex:`, `Color.orange`, hex integers and `Image(systemName:)` / `systemImage:`.

  ```sh
  npx brand literals web --kind web      # in CI, from the repo root; --kind apple for an Xcode project
  npx brand literals --update            # first time: writes .brand-literals.json at today's numbers; later: lowers it
  npx brand literals --list              # every literal, with file and line
  ```

  The baseline (`.brand-literals.json`, `{"colors": 12}`, default zero) is a ratchet: a new literal fails, a removed one asks for `--update`, and `--update` never raises a number. A line with `brand-allow` in a comment on it (or `no-color-literals`, the ESLint disable) is not counted: say why there, e.g. `// brand-allow: a client's color`.

An app wires them into the lint it already runs, so CI needs no new step: add the block to `eslint.config.js`, and chain the count into the script, e.g. `"lint": "eslint . && brand literals web --kind web"` (and `brand literals apple --kind apple` for the Apple client). A release of this repo carries the new files; an app picks them up with `npm run sync` or `/brand-sync`.

### Figma and Doop

Neither reads this repo, so each gets a generated file. They are for starting or updating a design file; the tokens stay the source.

- **Figma:** `packages/figma/sync.js` makes the tokens Figma variables (Company, Base, one per app theme, Foundations) and brings them back in step when run again. Run it in a file with the Figma MCP's `use_figma`. On a plan with one mode per collection (Starter) each theme becomes two collections, "<app> / Light" and "<app> / Dark"; with modes it is one collection with Light and Dark.
- **Doop:** `packages/doop/<theme>.json` is a `create_tokens` batch (light as the default, dark as a theme) and `packages/doop/guidelines.md` is a style guide for `set_guidelines`. The brand canvas linked above keeps its own token names, so map ours onto them instead of adding a second set.

## Working in this repo

Edit `tokens/tokens.json` (or a guideline), then `npm run build`. That rewrites the generated files in `packages/` (`npm/dist/`, `apple/Sources/SeferBrand/Generated/`, `figma/`, `doop/`); commit the result. `npm run check` and CI fail if it is out of date; `npm test` also checks every theme's contrast and the packaging of both npm packages, and `swift test` the Swift package. The npm package copies the guidelines, logos and icons in when it is packed. `packages/ui/` and `packages/apple/Sources/SeferUI/` are written by hand (nothing to build): a new token role and the control that uses it are one pull request.

### Releasing

One tag and one version cover everything: `@seferdesign/brand`, `@seferdesign/ui` and the Swift products `SeferBrand` and `SeferUI`. The version is the date, `YEAR.MONTH.N` (`2026.12.1` is the first release of December 2026; nothing is zero-padded, because npm and SwiftPM read the tag as semver), and a change to only one package (a UI-only fix, say) still gets one, so "pm is on brand 2026.12.2" describes the whole look.

```sh
npm run release -- --push      # check, test, swift test, write the version, commit "Release vX", tag, push
```

`--dry-run` shows the version and what stands in the way. Pushing the tag runs `.github/workflows/release.yml`: it publishes both npm packages to [npmjs.org](https://www.npmjs.com/org/seferdesign) (brand, then ui; with provenance; a version already there is skipped, so a failed run can be run again), creates the GitHub release with both tarballs, and builds the Swift products from the tag the way an app does. Swift needs no publishing: SwiftPM reads the tag. [RELEASING.md](RELEASING.md) has the one-time npmjs.org setup (the account, the `@seferdesign` scope, a first publish from a laptop, then trusted publishing, so there is never a token) and what to do when a release fails.

### Updating the projects

`projects.json` lists the projects that use the package. `npm run sync` reports where each stands and `npm run sync -- --help` shows how to update one (it never commits). To roll a release out to every project, with the code changes and a pull request each, run the `/brand-sync` skill (`.claude/skills/brand-sync/`); it uses `brand adopt` for a project that has not adopted the package yet. A project whose app has no theme in the tokens has to get one (and a release) before it can adopt the package. Every January the year in the version moves, so an app's range (`^2026.12.1`) does too: that is an ordinary sync.

A new app is `apps.<name>` in the tokens plus an icon: the steps are in [guidelines/brand.md](guidelines/brand.md). It then gets `css/<name>.css`, `BrandTheme.<name>` and an entry in the JS themes. [AGENTS.md](AGENTS.md) has the rules for working here.
