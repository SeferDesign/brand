# Accessibility

Part of "done", checked before a change is called finished.

- **Every control has a name.** An icon-only button gets `aria-label` (web) or `.accessibilityLabel` (Apple). A custom control that is not a button or toggle says what it is (`.accessibilityAddTraits`, or a `role`).
- **Every input has a label**, wrapped around it or associated with it.
- **Anything clickable can be reached and used with the keyboard**, with a visible focus ring (`ring`).
- **Never carry information by color alone.** Pair it with an icon or text; a status color only adds emphasis.
- **Text reads**: 4.5:1 against its background in light and in dark. `npm test` checks the tokens' own pairs; check any color you add.
- **Touch targets** are 44 pt. A control smaller than that has padding that makes up the difference.
- **Motion respects the system's setting** (see design.md). Nothing needs to move to be understood.
- On the web, `eslint-plugin-jsx-a11y` runs in the app's lint, from the shared block (`a11y()` of `@seferdesign/ui/eslint`), and a finding is fixed, not disabled. A new field component is added to the block's `controlComponents` option so its label is checked.
