# Interface

Controls that every app builds the same way, so a person who knows one knows them all. Each has a web and an Apple version, with the same names and the same order of things (see design.md).

## Pickers and dropdowns

- **Where the options have something to show, show it**: a source's logo, a client's color, an account's avatar, an icon. Use the app's rich select (web) and rich menu picker (Apple), not a plain `<select>` or `Picker`. A plain one is fine when there is nothing to add (a number of days).
- A list that drops down from a control is one component; do not build a second kind per page.

## Menus

- **Every item has an icon**, from Lucide (see icons.md). On Apple the menu has to ask for them (`.menuIcons()` from the brand package; without it a macOS menu shows only titles), and a source's own logo goes in as a plain image.
- **Group items by what they do**, and let the wrapper draw the line between groups. It skips an empty group and never doubles a divider, so the web and Apple menus stay in step. Do not place a divider by hand.

## Colors

- Any color field is a color picker: swatches, none, any color, and a hex field. Never a bare text box for a color.
- A color a person chose (a client's, a calendar's) is data: draw it as a dot or a wash, not as text, and do not rely on it alone to carry meaning (see accessibility.md).

## Other systems' text

- A description pulled from GitHub, ClickUp, Linear or Jira is shown as Markdown, never as raw HTML. A command line prints the source text.

## Mac

- A page's own controls (view switches, filters, New, Edit, Delete) go in the window's toolbar. The iPhone and iPad keep them in the page's title. The Mac has one window.
- A segmented control takes its natural width. Related controls that are not segmented go in one capsule with hairlines between the parts.
