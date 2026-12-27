# Calm UI: build plan for the brand package and PM

Third tab on iPhone is Tasks.

## Approach

Add the new look beside the old one, move PM to it, and only then make it the default. Eight projects share this package, and changing today's values (46 pt rows, 28 pt titles, cards) would restyle all of them at their next sync.

One pull request per step. Each step leaves PM working.

## Step 0: Prove the two risky parts (PM, throwaway branch)

- Mac window: the inset rounded content sheet inside `NavigationSplitView`, with the native toolbar, swipe back and the inspector. Needs one on-screen look; off-screen snapshots can't draw window chrome.
- Open iPhone Duo: two panes split at the fold, with tabs. Check in the Simulator.

If either fights the system, the design changes to fit the system, not the other way round.

Done, both work:

- Mac: the inset page sits under the native 52 pt toolbar, also on a pushed page. An inspector is a system column beside the page, not inside it. The sidebar glass and Back button don't draw off screen, so check them on screen in step 2, with swipe back.
- Open Duo: `NavigationSplitView` with a 475 pt list column splits at the fold (the default column is 320). The system puts the tabs, open and closed, in a column down the right edge; the closed Duo's Back button is there too. The designs drew a bottom bar: follow the system.

## Step 1: Brand package

Tokens (`tokens/tokens.json`), all additions:

| Token | Value |
| --- | --- |
| role `chrome` | `#f6f6f7` / `#111214` |
| `layout.compactRowHeight` | 36 pointer, 48 touch |
| `layout.sheetInset`, `radiusSheet` | 8, 12 |
| `layout.toolbarHeight`, `navWidth` | 52, 216 |
| type `pageTitle`, `toolbarTitle`, `detail` | 24 semibold, 17 semibold, 12 |

`build.mjs` needs the new keys in its CSS, Swift and contrast test (`muted-foreground` on `chrome`).

Controls, in `SeferUI` and `@seferdesign/ui`:

- `ContentSheet`: the chrome window with the inset page.
- `ListSection`: a plain heading with rows under it, no card.
- List row style: line height, inset rounded selection and hover.
- `MetaText`: the quiet text that replaces a chip on a row.
- `Properties`: label and value pairs for an inspector.
- Sidebar: search field with ⌘K at the top. Selected fill and quiet counts already exist.

`Chip`, `groupCard`, `task-group` and current values stay for the other apps.

Guidelines: add the new style to `design.md`, `interface.md` and `ux.md`, saying PM uses it now and the rest follow. It replaces "a group is one card", "chips are capsules" (on rows), 46 pt rows and 28 pt titles.

Verify: `npm run check`, `npm test`, `swift test`, `swift build --target SeferBrand -Xswiftc -application-extension`.

Release: PM can build against the local checkout first. `npm run release -- --push` publishes to npm, so it waits for your go-ahead. PM asks for 2026.12.15 and the latest release is 2026.12.17, so take that update first, on its own.

## Step 2: PM shell (Mac and iPad)

- Window: chrome background, `ContentSheet`, 216 pt sidebar.
- Sidebar (`RootView`, `Route.work` and `library`): Search, Today, Needs Me, Upcoming, Tasks; Work: Clients, Projects, Notes; Pinned.
- Plan leaves the sidebar. It stays in the Go menu and the launcher, and opens from Today. The Go menu's ⌘ numbers change.
- Page titles move into the toolbar on the Mac. `PageTitle` (about 20 files) keeps its large title on iPhone only.

## Step 3: PM rows and lists

- `TaskRow`: status circle, title, then plain text. No source mark or client name by default; project stays.
- Source and client remain options under Settings → Appearance → Preview. Only the defaults change, so saved choices survive.
- Priority and agent marks stay, at the end of the row.
- Cards (`listCard`, `groupCard`) become `ListSection`.

## Step 4: PM screens

One pull request each, in this order:

1. Today, combined. `CombinedDayView` already lines tasks up with blocks. Move events, lunch and free time from full-width rows into the right column, and restyle both columns. `CombinedDay` itself shouldn't change.
2. Today, separate, and Tasks.
3. Task page and inspector: properties column, agent question first.
4. Needs Me and Decide.
5. Plan: hour grid with a summary inspector and one filled button.
6. Upcoming.
7. Projects and Clients: facts and links in a side column.
8. Notes: list and reader side by side on the Mac. This is a structural change to `NotesScreens`, not a restyle.
9. Launcher: "Now" first.

Screens with no design (Settings, forms, workflows, sources, accounts, usage, agent runs, email, meetings) pick up the shared rows, type and spacing. Each gets a screenshot pass, not a redesign.

## Step 5: iPhone and Duo

- `PhoneRoot` tabs: Today, Needs Me, Tasks, More, plus New task.
- Phone Today: booked time as section headings.
- Task page: actions at the bottom.
- Open Duo, new behavior: sidebar hidden by default, and a task opens beside the list instead of as a sheet. Today `Platform.hasTaskPane` is false on any iPhone, so it has to follow width there.
- Widgets and the share extension: type and colors only.

## Step 6: PM web

PM's rules keep web and Apple in step. There are no web mockups; the web follows the Mac designs: `AppShell` (sidebar and sheet), `TaskRows`, `TaskList`, `CombinedDay`, then the other pages in the Apple order. Screenshots at desktop and phone width, light and dark.

## Step 7: Finish

- Update `apple/AGENTS.md`, `docs/apple.md` and PM's README screenshots if any.
- Once you've lived with it, move the other apps through `/brand-sync`, one first.
- Then make the new values the default and delete the old tokens and controls.

## Checks for every PM step

- `make -C apple test` and `make -C apple test-ios`; `npm run lint` and web tests for web steps.
- Before and after snapshots, off screen, light and dark, posted for your review.
- `brand literals` stays at zero.

## Risks

- Mac window chrome may not allow the sheet exactly as drawn (step 0).
- 36 pt rows are tight for Dynamic Type and long titles: rows must grow, not truncate.
- Old and new styles coexist in the package until step 7.
- The web may need its own design pass if the Mac layouts don't translate.

## Not in scope

API, database and CLI: nothing in these designs needs them. Check again if a screen turns out to need data the API doesn't send.
