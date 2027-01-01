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

- **A button, card, alert, badge, table, tabs, checkbox, avatar, empty state, text field or loading mark is the shared one**, never a copy in the app: `Button`, `Card`, `Alert`, `Badge`, `Table`, `Tabs`, `Empty`, `Input` and `Textarea`, `Skeleton` and `Spinner`, `Kbd`, `Toaster` (web, `@seferdesign/ui`). A page opens with `PageHeading`. They are drawn with the roles, so an app's look comes from its theme and never from its own variants.
- The set is the same in every app, so a variant an app needs (a new button kind, a new alert tone) is added to the shared component, not to the app. On Apple, SwiftUI's own controls are drawn by `BrandTheme`, and a button gives a little under a press (`pressFeel`).
- A badge is a capsule (it is the quiet kind of chip, for a state or a count); a button gives a little under a press; an alert is `destructive`, `success`, `info` or `warning`, each in its `-soft` background and its own text role.

- On the web, views of one page are a `SegmentedControl`, a date a `DatePicker`, a long list's pages `Pagination`, nested pages a `Breadcrumb`.
- Confirm what cannot be undone with `AlertDialog` (web) or `confirmationDialog`. A list of choices is a menu, not a popover.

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

- The web's light, dark or system choice is one `ThemeSwitch` (`<ThemeSwitch app="pm" initial={choice} />`) with a small Light and a Dark preview under it, so the choice can be judged before it is made; it sets `data-theme` and the app's cookie (`themeCookie`, `themeOf`; design.md). Apple's is `ThemeSwitch(selection:)`; the app applies the choice.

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
