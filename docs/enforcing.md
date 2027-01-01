# Enforcing it: no literals in an app's CI

"Use roles, never literals" is checked, not hoped for. Three pieces, all in `@seferdesign/brand` (no extra dependency; ESLint and Stylelint are the app's own).

## ESLint (JS, JSX, TS)

`brand/no-color-literals` reports a hex color (`#fff`, `#1a2b3c`, `#1a2b3c80`) or a color function with numbers (`rgb(0 0 0 / 50%)`, `hsl()`, `oklch()`) in a string or template, and a class from Tailwind's own palette (`text-teal-600`, `bg-red-500/20`, `bg-black`). `rgb(var(--x))`, `hsl(${h} 50% 50%)` and issue numbers like `#123` pass.

```js
// eslint.config.js
import { brandLiterals } from '@seferdesign/brand/eslint'
export default [
  // ...the app's own blocks
  brandLiterals({ files: ['web/**/*.{js,jsx,mjs}'], allow: [], ignores: ['web/lib/palette.js'] }),
]
```

Test files are skipped. A color that is data (a client's color, a palette the user picks from) is allowed one line at a time with `// eslint-disable-next-line brand/no-color-literals -- why`, a whole file of data goes in `ignores`, and a value allowed everywhere goes in `allow`.

## Stylelint (CSS)

`extends: ['@seferdesign/brand/stylelint']` forbids hex, named colors and `rgb()`/`hsl()`/`oklch()`. `var(--role)`, `transparent` and `currentcolor` pass.

## The count, for web and Apple

`brand literals` counts the colors written as values (hex, `rgb()`, Tailwind palette classes, `Color(red: 0.1`, `Color(hex: "#…"`, `Color.orange`, `.white`, `.black`, `0xRRGGBB`; a color made from data, as `Color(hex: client.color)`, is not one) and the icons from other sets (`systemName:`, `systemImage:`, `react-icons`, ...), plus system fonts at a written size (`.system(size: 13)`), sparkles icons and `·` separators (guidelines/ux.md), in the tracked source, and fails when a number is above its baseline. It is the same count `npm run sync` reports. It is also the Swift check: a script rather than SwiftLint rules, so there is nothing to install.

```sh
npx brand literals web --kind web      # in CI, from the repo root; --kind apple for an Xcode project
npx brand literals --update            # first time: writes .brand-literals.json at today's numbers; later: lowers it
npx brand literals --list              # every literal, with file and line
```

The baseline (`.brand-literals.json`, `{"colors": 12}`, default zero) is a ratchet: a new literal fails, a removed one asks for `--update`, and `--update` never raises a number. A line with `brand-allow` in a comment on it (or `no-color-literals`, the ESLint disable) is not counted: say why there, e.g. `// brand-allow: a client's color`.

## Wiring it in

An app adds these to the lint it already runs, so CI needs no new step: the block in `eslint.config.js`, and the count chained into the script, e.g. `"lint": "eslint . && brand literals web --kind web"` (and `brand literals apple --kind apple` for the Apple client). A release of this repo carries the new files; an app picks them up with `npm run sync` or `/brand-sync` ([maintaining.md](maintaining.md#updating-the-projects)).
