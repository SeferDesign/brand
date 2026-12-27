# Design

The apps are **calm and roomy rather than dense**: Linear's look, set in SF Pro. Quiet cool-neutral surfaces, hairline dividers, one accent, and short motion. Everything below has a value in `tokens/tokens.json`; use the token, never the number. The company's own identity is in brand.md; how controls are built is in interface.md.

pm and Git have moved to a quieter layout, in calm.md (brand repo); the other apps follow.

## Color

- **Use roles, never literals.** A color is `--primary`, `bg-muted`, `theme.mutedForeground`, not a hex. A new color is a new role in the tokens, for every app, or it is not needed.
- **One accent per app**, and it is `primary` (not `accent`, which is the neutral that a hovered row turns). The base theme's `primary` is ink; an app's theme replaces it with its color.
- **Status colors come in pairs**: a text/mark color and a `-soft` background (`danger` on `danger-soft`). `success` is done, saved, connected; `warning` needs a look; `info` is neutral; `danger` is what needs you or is late; `destructive` is for an irreversible action.
- **A client's or project's status has its own roles**: `status-active` (green), `status-paused` (amber), `status-done` (quiet grey), drawn as a dot beside the label (`Brand.status("paused")`, `bg-status-paused`). Never a literal green or `.orange`, and never the dot alone (accessibility.md).
- **Amber (`in-progress`) is work under way**, not a warning. Red is only for what needs the person or is late; keep it rare so it still means something.
- **Text pairs must read** (4.5:1, see accessibility.md): `foreground` on `background`, `muted-foreground` for secondary text. `subtle-foreground` and `ring` are for marks and placeholders, never for anything that has to be read.
- A list row has no wash or colored edge. A late one says so with a `danger` date, and a high or urgent one with a priority icon (ux.md).

## Light and dark

- Every screen works in light and dark and follows the system by default. On the web a person's choice goes on `<html data-theme="light|dark">`; none follows the system. Check both before calling a screen done.
- On the web the choice is a cookie (`themeCookie(app)`, read with `themeOf`) so the server draws the right theme from the first paint, and the switch is `ThemeSwitch` (interface.md).
- Never pick a color by mode in a view: the role already has a value for each.

## Charts

- A chart's series take `chart-1` to `chart-5` in order (orange, teal, blue, gold, mauve); money in and out and a goal use `success`, `danger` and `muted-foreground`, and grid and axis use `border` and `muted-foreground`. Never a literal. The colors are marks, not text, and never the only thing that tells series apart: label them.

## Type

- **Apps use the system face** (SF Pro) at 14 pt text, 12.5 small, 11.5 tiny, 28 for a page title, a medium weight for a row's title. The company's Inter is for seferdesign.com and print only.
- iPhone and iPad read from further away and are touched: type is 1.1 times larger there. On the web, a text field is at least 16 px under 48 rem wide, so iOS does not zoom when it is focused.
- On iPhone and iPad type follows Dynamic Type: use `BrandFont` (or `BrandFont.sized` for a size of your own), never `.system(size:)` or a system text style, and give a control a least height, not a fixed one.

## Shape and space

- One line per row: 46 pt with a pointer, 48 with a finger (`layout.row-height`). Wrap rather than truncate on a phone; controls drop under the title.
- Radius is 10 (`radius-lg`, `BrandLayout.radius`); `radius-md` (8, `radiusMedium`) and `radius-sm` (6, `radiusSmall`) for smaller things. A panel's corner is the row's corner plus the gap around the rows, so the panel and the highlight inside it are concentric.
- On the web the page's frame is the shell classes of `@seferdesign/ui/shell`, not each app's own: `page-heading` (title left, actions right), `section-heading`, the form's `record-form` and `form-field`, and `task-list` of `task-row`s. They are drawn with the roles, so they follow the theme.
- Lines between parts are hairlines in the `border` or `divider` role, one pixel. Do not use a system separator where it paints darker than the card's own border.
- Chips are capsules.
- A group of rows under a heading is one card: the heading is a quiet strip (`muted`) at its top, the rows are set in by `layout.row-inset`, and cards stand `layout.list-gap` apart, `layout.list-inset` from the page's edges. Its corners are `radius-sm` (6, `radiusSmall`), as a row's are. No space is left under the last row. On the web that is `task-group`, on Apple `groupCard` (`SeferUI`).

## Motion

- Quiet and short: a part of a page fades in and rises 8 pt over 300 ms (`ease-out`), the next 50 ms after; a lane folds in 200 ms; a pressed button gives a few percent and springs back; a control lights up under the pointer in 120 ms (`motion-quick-fade`, `BrandMotion.quickFade`). Values are in `app.motion`.
- Stagger only the first page of a session. Every page after just appears, so moving about never feels slow, and rows beyond the first screenful never wait.
- **Reduced motion is a cut**: no slides or fades, nothing that has to move to be understood. The CSS variables (`--motion-*`) go to zero under `prefers-reduced-motion`; on Apple check `accessibilityReduceMotion`. A spinner still turns, slowly: still, it looks like a hang.

## Same app, every client

A look that changes on the web changes on Apple, and the reverse, with the same names and the same order of things. The tokens are what keep them equal: a color, size or radius is changed once, in the tokens, for both.
