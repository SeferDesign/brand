// Stylelint rules that keep color literals out of an app's CSS: a color is a role (`var(--primary)`), never a value. Stylelint is the app's own.
//
//   // stylelint.config.mjs
//   export default {
//     extends: ['@seferdesign/brand/stylelint'],
//     ignoreFiles: ['web/app/globals.css'], // a file that has to hold values: say why in a comment beside it
//   }
//
// It forbids hex colors, named colors (`red`, `white`) and the color functions (`rgb()`, `hsl()`, `oklch()`...). `transparent`, `currentcolor`,
// `inherit` and `var(--role)` are fine. A literal that is right on one line (a client's color) takes `/* stylelint-disable-next-line color-no-hex -- why */`.
// `brand literals` (the `brand` command) counts the same literals for CI.
export const rules = {
  'color-no-hex': true,
  'color-named': 'never',
  'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
}

export default { rules }
