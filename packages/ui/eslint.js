// The accessibility lint every Sefer Design Co. web app runs, as an ESLint flat-config block (eslint-plugin-jsx-a11y is an optional peer of
// @seferdesign/ui: install it in an app that uses this).
//
//   import { a11y } from '@seferdesign/ui/eslint'
//
//   export default [
//     // ...the app's own blocks
//     a11y({ files: ['web/**/*.{js,jsx,mjs}'], controlComponents: ['FilterSelect', 'SettingSelect'] }),
//   ]
//
// It is jsx-a11y's recommended rules, plus the two settings below that every app repeats. `controlComponents` are the form controls a label can
// wrap: this package's own, and the app's (add them in the option; do not copy the list).
import jsxA11y from 'eslint-plugin-jsx-a11y'

/** Form components of this package (and the shadcn ones apps keep beside them) that a <label> around them is associated with. */
export const controlComponents = ['Input', 'Textarea', 'Checkbox', 'DatePicker', 'RichSelect', 'ColorPicker']

/**
 * @param {object} [options]
 * @param {string[]} [options.files] Which files the rules apply to (default: every JS and JSX file).
 * @param {string[]} [options.controlComponents] The app's own form components, added to the shared list.
 * @param {object} [options.rules] Rules to set or turn off over these.
 */
export function a11y({ files = ['**/*.{js,jsx,mjs}'], controlComponents: own = [], rules = {} } = {}) {
  return {
    ...jsxA11y.flatConfigs.recommended,
    name: '@seferdesign/ui/a11y',
    files,
    rules: {
      // Names for controls, labels for inputs, keyboard access for clickable elements.
      ...jsxA11y.flatConfigs.recommended.rules,
      // A label around one of these form components is associated with it (a label with the control inside, or `htmlFor`).
      'jsx-a11y/label-has-associated-control': ['error', { controlComponents: [...new Set([...controlComponents, ...own])], assert: 'either', depth: 4 }],
      // Opening a dialog or a page whose one job is a field puts the cursor in it; our own Input components are such fields.
      'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
      ...rules,
    },
  }
}

export default a11y
