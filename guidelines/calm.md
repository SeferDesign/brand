# Calm style

A quieter layout than design.md's. **pm uses it now; the other apps keep design.md until they move.** Where the two differ, this file wins for an app that has moved. Colors, motion, light and dark, and ux.md still apply.

## Window

- On Apple, set `.calmLook()` once on the wide layout: the sidebar and group cards then draw this way. Apps that have not moved are unchanged.
- The window is `chrome`: its toolbar and sidebar. The page is an inset, rounded sheet in it (`ContentSheet`), `layout.sheet-inset` from the edges with the `radius-sheet` corner. In a compact width there is no sheet. On a phone wide enough for one (a Duo opened out) it runs off the bottom edge (`runsToBottom`).
- The page's title and controls are at the top of the sheet: on the Mac they are toolbar items drawn plain (no glass, no system title) over the sheet, and the web passes them as `toolbar`. On a phone the title is large (`pageTitle`).
- The sidebar is `layout.nav-width` wide, with search and ⌘K at its top (`SidebarSearch`; `CommandPaletteTrigger` on the web). Counts are plain grey numbers.

## Controls

- Controls in the header are words and icons, not filled or boxed buttons (`data-calm` draws `PageHeading` this way on the web). A switch between views of a page is `CalmSegments`.
- A status is a circle: a plain ring when open, half filled when begun.

## Lists

- A group of rows is a heading with rows under it (`ListSection` on the web), not a card.
- The exception is a summary that has to stand apart: a dashboard's figures and what needs attention are each a panel (a `raised` fill with a hairline; `<Card data-panel>` on the web).
- A table is rows without rules under quiet column names; the fill under the pointer is rounded. `data-calm` draws `Table` and `Card` this way on the web.
- A row is `layout.compact-row-height` (36 with a pointer, 48 with a finger), one line, and grows rather than cuts off. Selection and hover are an inset rounded fill (`lineRow`; `ListRow`).
- What a row says beside its title is plain quiet text (`MetaText`), not a chip. Show only what tells rows apart. Red is for what is late.

## Column

- A page stops at `layout.page-width` and centres in the sheet, its header with it; a form stops at `layout.form-width`. A calendar or a board may fill the sheet. On the web this is `data-calm` itself (`data-wide` on a child opts out); on Apple `scrollColumn()` or `pageColumn()`, and `PageHeader` keeps to it by itself (a form's screen says `brandHeaderWidth`).
- The header has a hairline under it, the sheet's width. A page does not draw its own.
- A row's text starts where the title does; its hover and selection fill reaches past the column.

## Headings and forms

- One section heading: small, quiet, semibold, with its action at the far end (`SectionHeading`; `ListSection` on the web). Red only for what is late. No icons, chevrons or rules.
- A short form is lines, not boxes: a name, its control, a hairline (`FieldRow`).
- What a list's rows say sits in the same places on every list of the same thing: a person learns one row, not one per page.

## Detail

- Facts about a record are label and value pairs (`Properties`) in an inspector or side column, not chips under the title.
- `detail` (12) is the size for quiet text.
