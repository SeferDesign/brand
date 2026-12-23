# Brand

From `brand-identity.pdf`. Two things share the name: the **company** (seferdesign.com, the wordmark, print) and the **apps** (one per entry in `apps` in the tokens). They look related on purpose, and are not the same thing.

## The company

- **Wordmark.** One path, filled with `currentColor`: off-black (`#121212`) on a light ground, white on a dark one. Never tinted, outlined, or set in a tool's color. The round period that ends it is part of it; never drop it.
- **Size and space.** 175 px wide in a site header, 120 px in a footer, 147.5 px in a mobile header. Below 120 px use the S monogram alone. Keep at least the height of the S clear on every side.
- **Type.** Inter. Headings 600 with tight tracking (−3.5%), text at 400 and 500. The scale is in the tokens (`company.type`).
- **Color.** Off-black, white, three greys, a hairline grey, a panel grey, and one warm amber (`#d98e1f`, "the sun"). Amber is for apps only, never on the wordmark.

Files: `images/logo/wordmark/` (SVG, PNG, EPS, DST for embroidery) and `images/logo/icon/` (the S monogram, square and rounded).

## The apps

- Each app is a graphite or paper cell with its **two-letter symbol in SF Pro Display**, a **strip of its own color** along the bottom, and the **same amber period**. The company mark stays monochrome; the tools carry the color.
- An app's color is its accent (`primary` in its theme) and the strip of its icon. Pick it once; the icon and the interface then agree.
- Icons are in `images/icons/` (`<app>-light.svg`, `-dark.svg`, and `-square` for square corners) and, layered for Xcode and Icon Composer, `images/icons/apple/<app>/Icon.icon`.
- A **test build** (one that installs beside the real app, as "PM Test") has its own icon: a blueprint sheet with the app's letters, dashed drafting lines, and a strip along the bottom striped in the app's color and white. It is the same in light and dark, and built from the live icon (`images/icons/<app>-test.svg`, `-test-square.svg`, and `images/icons/apple/<app>/IconTest.icon`): don't draw one by hand. In an Xcode app, add `IconTest.icon` beside `Icon.icon` and have only the test build set `ASSETCATALOG_COMPILER_APPICON_NAME=IconTest`.
- The interface is not the company's: apps use SF Pro and the app theme, not Inter and the company palette (design.md).

## A new app

1. Choose its strip color. It has to read on graphite and on paper, and be clearly not another app's.
2. Make its icon from an existing one (`images/icons/apple/<app>/Icon.icon`), unless it keeps an icon of its own (nanit), then add `apps.<name>` to `tokens/tokens.json` with that color as `icon`.
3. Give it a `theme` (the roles it changes, light and dark: usually `primary`, `primary-foreground`, `accent-soft`, `sidebar-primary`, `sidebar-primary-foreground`) and run `npm run build` (it also makes the app's test icon). `npm test` checks that its text is readable.
4. The build adds `css/<name>.css` and a `<name>` theme to the npm package, and `BrandTheme.<name>` to the Swift package. Release (`RELEASING.md`), then run `npx @seferdesign/brand adopt <name>` in the app: it adds the dependency, the imports, the Swift package, `.brandTheme(.<name>)` and the `AGENTS.md` section, and lists what is left to review (`docs/adopting.md` in the brand repo).
