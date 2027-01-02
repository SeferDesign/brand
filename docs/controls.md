# Shared controls

The controls that [guidelines/interface.md](../guidelines/interface.md) says every app builds the same way ship here, so an app imports them instead of writing its own. They are drawn with the roles from the tokens, so they follow the app's theme.

| Control | Web (`@seferdesign/ui`) | Apple (`SeferUI`) |
| --- | --- | --- |
| Color picker (swatches, none, any color, hex) | `ColorPicker` | `ColorField` |
| Rich select, with source-logo, color-dot and avatar marks | `RichSelect` | `RichMenuPicker` |
| …with a search box, and several at once | `searchable`, `multiple` | searches from five rows; `RichMenuPicker(selections:)` |
| …loaded when opened, with "Add what I typed" | `loading`, `onOpenChange`, `onCreate`, `footer` | web only |
| A list's keyboard: arrows, Return, keys that act on the row | `useListKeys` | `listKeys`, `listSelected` |
| Buttons on the row under the pointer | `hover-actions` (shell CSS) | `hoverActions` |
| Outline on what a drag would drop on | `drop-target` with `data-over` (shell CSS) | `dropTarget` |
| Thin progress bar or meter, with a marker | `ProgressBar` | `ProgressBar` |
| Chip with a remove or action button | `Chip` with `onRemove`, `action` (`text`, `reveal: 'hover'`); press the whole chip with `as="button"` | `Chip` with `onRemove`, `action` (`title`, `onHover`); press the whole chip with `onTap` |
| Dialog and side sheet | `Dialog…`, `Sheet…` | web only |
| Hover, cancel, tinted and large buttons | `Button` variants and sizes | `.hover`, `.hoverIcon`, `.cancel`, `.tinted(_)`, `.prominentLarge`, `hoverFill()` |
| A filter bar's filters behind one button | `FilterMenu` (and `RichSelect`'s `defaultOpen`) | `FilterMenu` (and `RichMenuPicker.opening`) |
| Search box over a list | `FilterBar`'s search | `SearchField`, `SearchChip` |
| Grouped menu wrapper (skips empty groups, never doubles a divider) | `DropdownMenuGroups` | `MenuGroups` |
| A row's right-click menu | `ContextMenu` | SwiftUI `.contextMenu` |
| Hairline, capsule Chip, GroupStrip, FilterBar | same names | same names |
| A group of rows under a heading | `task-group`, `task-group-head`, `task-group-body` (shell CSS) | `groupCard`; in a lazy list `groupCardHeader`, `groupCardBody`, `GroupCardStart`, `GroupCardEnd` |
| The page as an inset sheet (guidelines/calm.md) | `ContentSheet` (`toolbar`) | `ContentSheet`; the toolbar is the system's |
| A section without a card, and its rows | `ListSection`, `ListRow` | `SectionHeading`, `lineRow` |
| A form's line: name, control, hairline | `FieldRow` | `FieldRow` |
| The page's centred column | `ContentSheet`'s shell CSS | `pageColumn()`, `scrollColumn()` |
| The Mac's page header in place of a toolbar, and its window buttons | (web headers are the page's) | `PageHeader` (`compactBelow`), `WordButton` (also on iPhone and iPad), `HeaderIcon`, `HeaderBackButton`, `HeaderMenu`, `HeaderChoice`, `headerRow()`, `WindowButtons` |
| A Mac window's sidebar beside its page, folding away | `Sidebar` does this itself | `SidebarSplit`, `SidebarRail`, `SidebarRailButton`, `SidebarRailGap` |
| A page about one thing: work at the left, facts at the right | | `DetailColumns`, with `Property` |
| A launcher's field, section names and lines; a floating window | `CommandPalette` | `PaletteField`, `PaletteSectionTitle`, `PaletteRow`, `floatingCard` |
| One thing to decide | | `ChoiceCard`, `ChoiceOption`, `ChoiceHeadline`, `ChoiceGap` |
| A sidebar row under another (a saved view) | | `SidebarGuide` |
| Quiet text on a row; label and value pairs | `MetaText`, `Properties`, `Property` | same names |
| A few figures about one thing, side by side | `Facts`, `Fact` | same names |
| What happened to one thing, one line each | `ActivityList`, `ActivityItem` | `ActivityList`, `ActivityRow` |
| The box you write a comment or message in, with where it goes (Return adds a line, ⌘↩ sends; `returnAddsLine()` gives another SwiftUI `TextField` the same) | `Composer` | `Composer` |
| Search field at the top of the sidebar | `CommandPaletteTrigger` | `SidebarSearch` |
| Arrival motion | `motion-arrive`, `motion-fade` (CSS) | `reveal`, `pressFeel`, `pop` |
| Toast | `Toaster` | `Toast`, `ToastCard`, `.toast(_:)` |
| Progress of a long step | Apple only | `StepProgressBar` |
| Sidebar's status line (release, last sync), with success and danger tones | Apple only | `SidebarStatusLine` |
| Sidebar, with named sections that can fold | `Sidebar…`, `SidebarSection` | `SidebarList`, `SidebarSection`, `SidebarRow`, `SidebarRowLabel` |
| Search and command palette (⌘K), opened from the sidebar | `CommandPalette`, `CommandPaletteTrigger` | web only |
| Sign-in page | `LoginForm` | web only |
| Light / dark / system switch | `ThemeSwitch` | `ThemeSwitch(selection:)`, `ThemeSample` |
| Checkbox | `Checkbox` | `Checkbox` (off, on, mixed) |
| A person's picture, or their initials | `Avatar` | `Avatar` |
| Text field | `Input`, `Textarea` | `Input` (`lines:`) |
| Nothing to show | `Empty` | `Empty` |
| Views of one page | `SegmentedControl` | web only |
| A date from a calendar | `DatePicker`, `Calendar` | web only |
| A floating panel from a button | `Popover…` | web only |
| Pages of a long list | `Pagination` | web only |
| The way back up nested pages | `Breadcrumb…` | web only |
| Confirming something that cannot be undone | `AlertDialog…` | web only |
| A raised card, a lit edge | `Card` | `raisedCard`, `litEdge` |
| Basic components: `Button`, `Badge`, `Alert`, `Card`, `Table`, `Tabs`, `Kbd`, `Skeleton`, `Spinner`, `Toaster`, `PageHeading` | yes | web only |
| Page shell CSS (page and section headings, form fields, a list of task rows) | `@seferdesign/ui/shell` | web only |
| jsx-a11y lint block | `@seferdesign/ui/eslint` | web only |

The web package's full list of names, install and Tailwind setup are in [packages/ui/README.md](../packages/ui/README.md).

## Web

```sh
npm install @seferdesign/ui   # React, Radix and lucide-react are its peer dependencies; @seferdesign/brand itself has no React
```

## Apple

The app target links `SeferUI` next to `SeferBrand`; an app that wants only the style links `SeferBrand` alone.

```swift
// target: .product(name: "SeferUI", package: "brand")
import SeferUI

ColorField(hex: $hex)
RichMenuPicker(selection: $source, options: [.init("github", "GitHub", mark: .source("github")), .init("acme", "Acme", mark: .color(.blue))])

SidebarList {
    SidebarSection("Records", isFolded: folded, onToggle: { folded.toggle() }) {   // leave both out for a section that stays open
        SidebarRow("Clients", icon: "users", isSelected: page == .clients) { page = .clients }
    }
}
.background(theme.sidebar)
```

Source logos come from the app's asset catalog (`LogoGitHub`, `LogoClickUp`, `LogoLinear`, `LogoJira`, `LogoBitbucket`), as the Lucide icons do.

A `SidebarRow` can carry a `subtitle`, its own `icon` view and a `count` that is a red badge or, with `isCountQuiet`, a plain grey number; `SidebarRowLabel` draws the same inside a system `List` (on the iPad give that `List` `.tint(theme.selected)`, or it fills the selected row with the accent). On the web a `SidebarMenuButton` takes any children, so a row composes these itself.

On the Mac, `SidebarSplit` lays out the sidebar and the page, holds the window's buttons still and animates the sidebar. It replaces the app's own `HStack`, the sidebar's top padding and width, `brandSheetLeading` and `WindowButtons`:

```swift
SidebarSplit(isSidebarHidden: sidebarHidden) {
    Sidebar()
} page: {
    ContentSheet { page }
} rail: {
    SidebarRail(showSidebar: { sidebarHidden = false }) {
        SidebarRailButton("Today", icon: "calendar-check", isSelected: page == .today) { page = .today }
    } footer: {
        EmptyView()
    }
}
```

The `rail` is what the hidden sidebar leaves behind: the window's buttons stay over the chrome and the pages are icons under them, each named beside it under the pointer. With one, give `PageHeader` no `showSidebar`. It is optional: without it the header takes `showSidebar` and moves up in line with the window's buttons.

`PageHeader`'s row is a `sheetInset` under the line of the window's buttons, so the title has the same room over and under it. A header row the app draws itself takes `headerRow()` to stay in line. In a window with no sidebar the buttons are beside the header: pass `besideWindowButtons`, and it starts clear of them and on their line.

## Why some pieces are web only

- **`Dialog` and `Sheet`:** SwiftUI has `sheet`, `alert` and `confirmationDialog`.
- **Loading and "Add what I typed":** an Apple screen browses a source's list in a sheet of its own, with the system's search.

- **The basic components:** SwiftUI has its own `Button`, `GroupBox`, `Table`, `TabView` and `ProgressView`, drawn by `BrandTheme`. `PageHeading` is the screen's navigation title.
- **`SegmentedControl`, `DatePicker`, `Popover`, `AlertDialog`:** SwiftUI has a segmented `Picker`, `DatePicker`, `popover` and `confirmationDialog`.
- **`Pagination` and `Breadcrumb`:** an Apple list scrolls, and its navigation stack draws the way back.
- **The shell CSS:** class names, where SwiftUI has `BrandTheme` and `BrandLayout`.
- **The command palette:** pm's Mac launcher is a floating window with its own global shortcut, tied to pm's tasks and agents; biz has no need for one. A second app that wants a launcher is the time to share it.
- **`LoginForm`:** an Apple app signs in to a server it is told about, so its screen asks for more than the web page does.
- **The ESLint block.**

## Why some pieces are Apple only

- **The extra button styles:** the web's `Button` has these as `variant` and `size`, and CSS has `:hover`.

- **`StepProgressBar` and `SidebarStatusLine`:** they came with updating an installed app from its checkout ([app-utils](https://github.com/SeferDesign/app-utils)). A web app is deployed with its server, so it has nothing to update; a web twin waits for a web app that needs one.

The icons the Apple controls draw come from the app's own asset catalog, so list what you use in its `brand lucide` file; a missing one is blank:

| Control | Lucide icons |
| --- | --- |
| Toast, status line | `hourglass`, `circle-check`, `triangle-alert` |
| `SearchField`, `SearchChip` | `search`, `x` |
| `Chip` with `onRemove` | `x` |
| `Composer` | `arrow-up`, `chevron-down` (and each mode's own) |
| `RichMenuPicker` | `chevron-down`, `check`, `search`, `x` |
| `FilterMenu` | `list-filter`, `check` |
| `SidebarSection` that folds | `chevron-down`, `chevron-right` |
| `SidebarSearch` | `search` |
| `SidebarRail` | `panel-left` |
| `Checkbox` | `check`, `minus` |

Plus whichever the app passes.
