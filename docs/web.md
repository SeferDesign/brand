# Web: `@seferdesign/brand`

For a Tailwind v4 app. (`brand adopt` does this setup for you: [adopting.md](adopting.md).)

```sh
npm install @seferdesign/brand
```

```css
@import "tailwindcss";
@import "@seferdesign/brand/css/pm";    /* the base theme and pm's accent; "@seferdesign/brand/css" is the base alone */
@import "@seferdesign/brand/tailwind";  /* bg-primary, text-muted-foreground, bg-company-black, and `dark:` that follows data-theme */
```

Without Tailwind, import the CSS files alone and use the variables (`var(--primary)`).

## Light and dark

Set `data-theme="light"` or `"dark"` on `<html>`; with neither, the page follows the system. The package has what keeps a person's choice and previews it:

- `themeCookie("pm")`, `themeOf`, `themeAttribute` and `themeCookieValue`: the cookie that keeps the choice.
- `themeSample(mode, theme)`: a theme's roles in one mode, for a Light and Dark preview.

The switch itself is `ThemeSwitch` in `@seferdesign/ui` ([controls.md](controls.md)).

## From JS

```js
import { colors, themes, company } from "@seferdesign/brand";
colors("pm", "dark").primary; // "#3ccfba"
```

## Logos, icons and guidelines

They ship in the package: `@seferdesign/brand/images/icons/pm-dark.svg`, `@seferdesign/brand/images/logo/wordmark/logo.svg`, `@seferdesign/brand/guidelines/design.md`.
