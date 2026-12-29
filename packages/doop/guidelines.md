# Sefer Design Co. style

From @seferdesign/brand (the guidelines folder). Use the canvas's tokens as var(--name); a role below is the token `--color-<role>`.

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
2. Make its icon from an existing one (`images/icons/apple/<app>/Icon.icon`), then add `apps.<name>` to `tokens/tokens.json` with that color as `icon`.
3. Give it a `theme` (the roles it changes, light and dark: usually `primary`, `primary-foreground`, `accent-soft`, `sidebar-primary`, `sidebar-primary-foreground`) and run `npm run build` (it also makes the app's test icon). `npm test` checks that its text is readable.
4. The build adds `css/<name>.css` and a `<name>` theme to the npm package, and `BrandTheme.<name>` to the Swift package. Release (`RELEASING.md`), then run `npx @seferdesign/brand adopt <name>` in the app: it adds the dependency, the imports, the Swift package, `.brandTheme(.<name>)` and the `AGENTS.md` section, and lists what is left to review (`docs/adopting.md` in the brand repo).

---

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

---

# Interface

Controls that every app builds the same way, so a person who knows one knows them all. Each has a web and an Apple version, with the same names and the same order of things (see design.md).

**They ship from the brand repo, so an app imports them instead of writing its own:** `@seferdesign/ui` on the web (`npm install @seferdesign/ui`) and the `SeferUI` product of the Swift package on Apple (link it next to `SeferBrand`). The names below are theirs, web first, then Apple. A control an app needs that is not there is added there (one pull request with any role it needs), not built in the app; an app keeps only what is its own (a task row, a launcher).

## Pickers and dropdowns

- **Where the options have something to show, show it**: a source's logo, a client's color, an account's avatar, an icon. Use the rich select (`RichSelect`, web) and rich menu picker (`RichMenuPicker`, Apple), not a plain `<select>` or `Picker`. The marks are a source's logo (`SourceLogo`), a color dot (`ColorDot`, `.color`) and an avatar (`Avatar`, `.avatar`). A plain one is fine when there is nothing to add (a number of days).
- A long list is searched, and several can be chosen at once where that is what is meant: the same control with `searchable` and `multiple` (`RichMenuPicker(selections:)` on Apple, which searches a list of five or more by itself). Do not build a combobox.
- A list that drops down from a control is one component; do not build a second kind per page.

## Menus

- **Every item has an icon**, from Lucide (see icons.md). On Apple the menu has to ask for them (`.menuIcons()` from the brand package; without it a macOS menu shows only titles), and a source's own logo goes in as a plain image.
- **Group items by what they do**, and let the wrapper draw the line between groups (`DropdownMenuGroups` on the web; `MenuGroups` with a `MenuGroup` for each group on Apple). It skips an empty group and never doubles a divider, so the web and Apple menus stay in step. Do not place a divider by hand.

## Colors

- Any color field is a color picker (`ColorPicker`, web; `ColorField`, Apple): swatches, none, any color, and a hex field. Never a bare text box for a color.
- A color a person chose (a client's, a calendar's) is data: draw it as a dot or a wash, not as text, and do not rely on it alone to carry meaning (see accessibility.md).

## Chips, strips and filters

- A chip is a capsule with a hairline outline and small quiet text (`Chip`); what is only a note about a list (a day's birthdays) is a quiet strip of chips above it, not rows in it (`GroupStrip`). A line between two parts of a page is a `Hairline`, in the divider color, never the system's separator.
- What has been picked is shown as chips, each with its own remove button (`Chip` with `onRemove`; `action` for another button).
- How much is done or used is a `ProgressBar`, with a `marker` where it should be by now; never a bar drawn in the app.
- A few figures about one thing are `Facts`, not tiles. Its history is one `ActivityList`, newest first, under its `Composer`.
- Every list page's filters are one `FilterBar` under its title: an optional leading control, the search, the filters (each only its icon until something is chosen), and a quiet Clear while any is set. A list with more than a few filters puts them behind one button (`FilterMenu`), and each shows once it is set.
- Things arrive with `motion-arrive` (web) and `reveal` (Apple), and a pressed button gives a little (`pressFeel`); see design.md for the values.

## Basic components

- **A button, card, alert, badge, table, tabs, empty state, text field or loading mark is the shared one**, never a copy in the app: `Button`, `Card`, `Alert`, `Badge`, `Table`, `Tabs`, `Empty`, `Input` and `Textarea`, `Skeleton` and `Spinner`, `Kbd`, `Toaster` (web, `@seferdesign/ui`). A page opens with `PageHeading`. They are drawn with the roles, so an app's look comes from its theme and never from its own variants.
- The set is the same in every app, so a variant an app needs (a new button kind, a new alert tone) is added to the shared component, not to the app. On Apple, SwiftUI's own controls are drawn by `BrandTheme`, and a button gives a little under a press (`pressFeel`).
- A badge is a capsule (it is the quiet kind of chip, for a state or a count); a button gives a little under a press; an alert is `destructive`, `success`, `info` or `warning`, each in its `-soft` background and its own text role.

## Buttons on Apple

- `.quiet` and `.prominent` are the everyday two (`.quietFill` in a grid, `.prominentLarge` for a screen's main call to action). Cancel is `.cancel`, a way to finish something in a color is `.tinted(_)`, and a bare icon or a row that should light up under the pointer is `.hoverIcon` or `.hover`. On the web these are `Button`'s variants and sizes.
- A search box over a list is `SearchField`, or `SearchChip` in a row of filters (Apple; on the web it is the `FilterBar`'s search or the command palette).

## Dialogs (web)

- A dialog is `Dialog` and a pane from the side is `Sheet`, both with a title. Apple uses SwiftUI's own sheets and alerts.

## Toasts and status

- What something did, or how far it is, is a toast at the bottom of the window (`Toaster`, web; `.toast(_:)`, Apple). One that is done goes by itself; one still going stays.
- What the status line below started (a check for a newer release, an update) is said in that line, not a toast, and only toasted where no sidebar is on screen.
- An installed Apple app shows its build at the foot of its sidebar (`SidebarStatusLine`) only when it is not an up-to-date release: behind, or a development or test build (ux.md). A line that failed is `danger` and one that just succeeded is `success`.

## Appearance

- The web's light, dark or system choice is one `ThemeSwitch` (`<ThemeSwitch app="pm" initial={choice} />`) with a small Light and a Dark preview under it, so the choice can be judged before it is made; it sets `data-theme` and the app's cookie (`themeCookie`, `themeOf`; design.md). It has no Apple twin: the cookie and `data-theme` are the web's, and an Apple app keeps its own appearance setting.

## Other systems' text

- A description pulled from GitHub, ClickUp, Linear or Jira is shown as Markdown, never as raw HTML. A command line prints the source text.

## Sidebar

- An app's sidebar is the shared one (`Sidebar` and its parts, web; `SidebarList`, `SidebarSection` and `SidebarRow`, Apple): pages in named sections, the open page filled, the account at the foot.
- A section's name starts where its rows' icons do, never indented past them. A section that folds has a chevron after its name (the web's at the far end).
- The sidebar folds away and back with a short slide, never in one jump (`Sidebar`, web; `SidebarSplit`, Mac). On the Mac the buttons stay put; hidden, its icons stay.

## Lists

- A list of records works without the mouse: ↑ and ↓ select, Return opens, Escape clears, and the common actions have a key (`useListKeys`, web; `listKeys`, Apple).
- A row's common actions also show on the row under the pointer (`hover-actions`, `hoverActions`) and in its right-click menu. Nothing is only on hover: a touch screen has a swipe or a menu.
- Where a row can be moved (to a day, a group, a sidebar page), it can be dragged there, and what would take it is outlined (`drop-target`, `dropTarget`). A menu does the same move for the keyboard.

## Search and commands (web)

- ⌘K (Ctrl-K) opens one `CommandPalette`, from a `CommandPaletteTrigger` in the sidebar's header, never a button in the page's header. Before anything is typed it offers what a person most likely wants (create, views, commands); typing finds records and pages. Every item has an icon.
- On Apple a launcher is the app's own, and an app with no need for one has none.

## Sign in (web)

- The sign-in page is `LoginForm`: the app's mark, email, password, two-factor code, "Forgot your password?" (small and quiet) and a passkey. An app gives it how to sign in, never its own markup or classes.

## Mac

- A page's own controls (view switches, filters, New, Edit, Delete) go in the window's toolbar. The iPhone and iPad keep them in the page's title. The Mac has one window.
- A segmented control takes its natural width. Related controls that are not segmented go in one capsule with hairlines between the parts.

---

# Less UI

Every screen says as little as it can while still being usable. These apply to every app and every client, and a change to one page applies to its siblings.

## Text

- Delete text a person can act without: intros, subtitles that restate the title, helper lines under a setting, "nothing happens until you confirm".
- Secondary explanations are tooltips, never sublabels or paragraphs. A field has one label; text under it is only for an error.
- Use the words a customer would, one term per thing on every surface. No codebase, protocol or infrastructure names.
- Write plain, literal copy: no slogans, cute headings, "X, not Y", eyebrow labels, numbered steps like "01", or all caps.
- A button names its action ("Create client", not "Submit"), in sentence case ("New task"). Page names and the Mac menu bar keep title case.
- Never join facts with `·` or `|`. Lay them out, or drop one. `brand literals` counts `·`.
- A short date is "Dec 21". No ISO dates, and no "Due" or "Overdue" beside a date that its place or color already explains.

## Say each thing once

- A group header says it for its rows: no "Due today" under Today, no "Assigned by" under Assigned to you, no status chip the header names.
- A row under a client or project header does not name that client or project.
- One banner, badge or count per fact. A sidebar badge means no banner saying the same.

## Less

- No counts, timestamps, IDs, word counts or file paths unless the person can act on them.
- A badge is for an exception, never the default state. Color only carries meaning: no wash or edge to decorate a row.
- No decorative icons, rings or cards around plain rows, no nested borders. Never a sparkles icon (`brand literals` counts it); use one that says what the action does.
- Status a person cannot act on (last synced, the release they are on) is in Settings. The sidebar's foot speaks only when something is wrong or unusual.
- A section with nothing in it is hidden. An empty state is one short line, with a button only when it can add the missing thing.
- A control that has nothing to act on (a date range with no data, Back on the first step, Sync with nothing connected) is hidden.

## Actions and layout

- A header has one filled button at most. The next most common action may sit beside it; the rest go in a More menu, destructive ones included.
- A page's filters are one filter bar; more than a few go behind one Filter button.
- A long list is capped with "Show more".
- A short task is one form, not a wizard, and not a page of its own when a form elsewhere can take its fields.
- Wrap a title rather than cut it off. A placeholder never looks like a filled value.

---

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

---

# Icons

**Every app draws its icons from [Lucide](https://lucide.dev)**, never an SF Symbol, another set, or an emoji. One set is what makes the apps look related. This repo does not carry the icons: it names the set (`icons` in `tokens/tokens.json`), and each app brings the ones it uses.

## Where an app gets them

| Platform | Use |
| --- | --- |
| Web (React) | `lucide-react` (a peer dependency of `@seferdesign/ui`; the brand package itself has no React): `import { Bell } from "lucide-react"`. |
| Web (anything else), email, WordPress | `lucide-static`: its `icons/<name>.svg` files (`currentColor`, 24 px). |
| Apple | An asset catalog in the app, with one image set per icon called `lucide-<name>`, built by `brand lucide` from `lucide-static` (SVG, black, 16 pt, template rendering, vector preserved). The brand package draws them: `Lucide("bell")`, `Label("Title", icon: "bell")`, `Button("Title", icon: "bell") { }`. |

Use the current Lucide. Icons are only added or redrawn now and then, so there is no version to keep in step; the command builds from the `lucide-static` named in the tokens (`icons.staticVersion`, `--lucide-version` to override); when an app updates `lucide-react`, rebuild its Apple catalog with the matching version if it wants the same drawing there.

A catalog has to be told which icons to carry, so an Apple app keeps its list of names in a text file (`icons.txt`: Lucide names separated by spaces or lines, `#` for a comment) and builds the catalog from it with `npx @seferdesign/brand lucide icons.txt --out <App>/Assets.xcassets/Lucide`. Do not copy a build script into the app. The web can use any Lucide icon, but **prefer one the Apple app already has**, and add it to the Apple list in the same change, so the clients stay in step.

Variants: `-filled` is the icon filled in, `-bold` a stroke of 3, `-medium` 2.5 (Lucide has one weight, 2). On the web with `lucide-react`, the equivalents are `fill="currentColor"` and `strokeWidth`.

## Use

- **Size 14** beside 14 pt text (`icons.size`); 16 in a menu or a toolbar; bigger only for an empty state. Stroke 2.
- An icon takes the color of the text beside it. Do not give an icon its own color unless it is a status.
- An icon next to text is decoration (hide it from assistive technology); an icon alone is a button and has a label (see accessibility.md).
- Every item of a menu has one (see interface.md).
- **Third-party logos are not Lucide.** A source's mark (GitHub, ClickUp, Linear, Jira) is that company's own asset, kept with the app, drawn as an image.

Lucide is ISC licensed (https://lucide.dev/license). An app that ships its icons keeps the license with them.
