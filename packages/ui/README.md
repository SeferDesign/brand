# @seferdesign/ui

The controls every Sefer Design Co. web app builds the same way ([guidelines/interface.md](../../guidelines/interface.md)), so an app imports them instead of writing its own. They are drawn with the roles of [`@seferdesign/brand`](../npm) through Tailwind v4 (`bg-popover`, `text-muted-foreground`, `border-divider`), so they follow the app's theme and light and dark.

React, Radix and lucide-react are **peer dependencies of this package only**: `@seferdesign/brand` stays tokens, CSS, JS and guidelines with no React. The Apple twin is the `SeferUI` product of the Swift package (`packages/apple`); the names match.

| Here | Apple | What |
| --- | --- | --- |
| `ColorPicker` | `ColorField` | Swatches, none, any color and a hex field. Never a bare text box for a color. |
| `RichSelect` | `RichMenuPicker` | A select whose options carry a mark and a second line; `searchable` and `multiple` for a long list and for several at once; `compactValue` shrinks it to its icon in a row of filters. |
| `SourceLogo`, `ColorDot`, `Avatar` | `SourceLogo`, `RichMenuPicker.Mark` | The marks: a source's logo, a color dot, a person's picture. |
| `DropdownMenu…`, `DropdownMenuGroups` | `MenuGroups`, `MenuGroup` | Menu parts; the grouped wrapper skips empty groups and never doubles a divider. |
| `ContextMenu` | `.contextMenu` | A row's right-click menu (also the Menu key), with the same groups. |
| `FilterMenu` | `FilterMenu` | A filter bar's filters behind one button; each shows once it is set. |
| `Hairline`, `Chip`, `GroupStrip`, `FilterBar` | `Hairline`, `Chip`, `GroupStrip`, `FilterBar` | Layout. |
| `ContentSheet`, `ListSection`, `ListRow`, `MetaText`, `Properties`, `Property` | the same, with `lineRow` for `ListRow` and no `ListSection` | The calm layout ([guidelines/calm.md](../../guidelines/calm.md)): an inset page, sections without cards, quiet row text, label and value pairs. |
| `ProgressBar` | `ProgressBar` | A thin bar of what is done or used, with an optional marker for where it should be by now. |
| `Dialog…`, `Sheet…` | none | A dialog and a side sheet. Web only: SwiftUI has its own. |
| `motion-arrive`, `motion-fade` (CSS) | `reveal`, `pressFeel`, `pop` | Arrival motion. |
| `Button`, `Badge`, `Alert`, `Card`, `Empty`, `Table`, `Tabs`, `Textarea`, `Kbd`, `Skeleton`, `Spinner`, `Toaster`, `PageHeading` | none | The basic components every app uses: shadcn-style, in the brand's roles, one set for all apps. Web only: SwiftUI has `Button`, `GroupBox`, `Table`, `TabView`, `ProgressView` and the rest natively, drawn by `BrandTheme`; `PageHeading` is an Apple screen's navigation title. |
| `Sidebar…`, `SidebarSection` | `SidebarList`, `SidebarSection`, `SidebarRow` | The sidebar: named sections of pages, a drawer on a narrow screen. |
| `CommandPalette`, `CommandPaletteTrigger` | none | ⌘K search and commands, opened from the sidebar. Web only: an Apple launcher is the app's own. |
| `LoginForm` | none | The sign-in page. Web only. |
| `ThemeSwitch` | none | Light, Dark or System, with a Light and a Dark preview. Web only: the cookie and `data-theme` are the web's, and an Apple app keeps its own appearance setting. |
| `shell.css`: `page-heading`, `section-heading`, `record-form`, `task-list`... | none | The page shell's classes. Web only: SwiftUI has no class names; the roles and sizes behind them are `BrandTheme` and `BrandLayout`. |
| `@seferdesign/ui/eslint` | none | The shared jsx-a11y lint block. Web only. |

## Use it

```sh
npm install @seferdesign/ui @seferdesign/brand react react-dom lucide-react @radix-ui/react-dropdown-menu @radix-ui/react-popover @radix-ui/react-slot @radix-ui/react-tabs @radix-ui/react-dialog @radix-ui/react-tooltip cmdk sonner
```

```css
@import "tailwindcss";
@import "@seferdesign/brand/css/pm";
@import "@seferdesign/brand/tailwind";
@import "@seferdesign/ui/css";                           /* motion-arrive and motion-fade, and Tailwind scans the controls' source (an @source of its own) */
@import "@seferdesign/ui/shell";                         /* the page shell's classes and base rules (below) */
```

The package ships its JSX source, with the automatic runtime (no `import React`), so an app's bundler compiles it with the rest: in Next.js add `transpilePackages: ["@seferdesign/ui"]`; Vite and others need nothing. The menu's open and close animations use the `animate-in` classes of `tw-animate-css` (shadcn's), if the app has it; without it the menu simply appears.

```jsx
import { ColorPicker, RichSelect, SourceLogo, ColorDot, DropdownMenu, DropdownMenuContent, DropdownMenuGroups, DropdownMenuItem, DropdownMenuTrigger } from "@seferdesign/ui";

<ColorPicker value={color} onChange={setColor} aria-label="Client color" />

<RichSelect value={source} onValueChange={setSource} aria-label="Source" options={[
  { value: "github", label: "GitHub", icon: <SourceLogo source="github" /> },
  { value: "acme", label: "Acme Co.", icon: <ColorDot color="#3b82f6" />, description: "3 open" },
]} />

<DropdownMenuContent>
  <DropdownMenuGroups groups={[
    [<DropdownMenuItem key="open"><PanelRight />Open</DropdownMenuItem>],
    [canEdit ? <DropdownMenuItem key="edit"><Pencil />Edit…</DropdownMenuItem> : null],   {/* empty: no stray divider */}
    [<DropdownMenuItem key="delete" variant="destructive"><Trash2 />Delete</DropdownMenuItem>],
  ]} />
</DropdownMenuContent>
```

```jsx
<main className="motion-arrive">{/* its children fade in and rise, one after another, when the site first opens */}</main>
```

### Basic components

The pieces every app has, so none writes its own copy: `Button` (`variant`: default, destructive, outline, secondary, ghost, link; `size`: default, sm, lg, icon; `asChild`; it gives a little under a press), `Badge` (a capsule; default, secondary, success, warning, info, danger, destructive, outline, ghost, link), `Alert` with `AlertTitle` and `AlertDescription` (default, destructive, success, info, warning), `Card` and its parts, `Empty` and its parts (a page or list with nothing in it), `Table` and its parts (`numeric-cell` on a `TableHead` aligns it to the end), `Tabs`, `Textarea` (and `Input`), `Kbd`, `Skeleton`, `Spinner` and `Toaster` (mount one at the root; `toast` comes from `sonner`). `PageHeading` is the title row in `shell.css`'s classes (`<PageHeading title="Tasks" description="..."><Button>New</Button></PageHeading>`). Each takes `className`, which wins over its own classes (`cn`), and sets a `data-slot` for styling from outside.

```jsx
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from "@seferdesign/ui";

<Card><CardHeader><CardTitle>Retainer <Badge variant="success">On track</Badge></CardTitle></CardHeader>
  <CardContent><Button size="sm" variant="outline">Open</Button></CardContent></Card>
```

### Searching and choosing several

```jsx
<RichSelect multiple aria-label="Clients" placeholder="All clients" value={clients} onValueChange={setClients} options={options} />

// A list read from somewhere else, where typing something that is not in it is allowed.
<RichSelect multiple aria-label="Repositories" value={repos} onValueChange={setRepos} options={found} loading={loading}
  onOpenChange={(open) => open && load()} onCreate={(text) => setRepos([...repos, text])} />
{repos.map((repo) => <Chip key={repo} onRemove={() => setRepos(repos.filter((each) => each !== repo))}>{repo}</Chip>)}
// A button with a word, shown while the chip is pointed at (always, on a touch screen)
<Chip icon={<Cake />} action={{ label: 'Message about Jane', text: 'Message', icon: <MessageSquare />, reveal: 'hover', onClick: message }}>Jane</Chip>
```

### Sidebar and command palette

`CommandPalette` wraps the shell (so ⌘K works while a narrow screen's drawer is shut) and `CommandPaletteTrigger` sits in the sidebar's header. The app filters and searches: give `groups` for the current `query`.

```jsx
<SidebarProvider defaultOpen={sidebarOpen}>          {/* read the sidebar_state cookie on the server */}
  <CommandPalette query={query} onQueryChange={setQuery} loading={loading} placeholder="Search clients, invoices…"
    groups={[{ heading: "Create", items: [{ key: "new-invoice", label: "New invoice", detail: "Create a client invoice", icon: FileText, href: "/invoices/new" }] }]}
    onSelect={(item) => router.push(item.href)}>
    <Sidebar collapsible="icon">
      <SidebarHeader><Brand /><CommandPaletteTrigger /></SidebarHeader>
      <SidebarContent>
        <SidebarSection id="work" label="Focus" folded={folded.includes("work")} onToggle={toggleSection}>   {/* no onToggle: never folds */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={path === "/"} tooltip="Today"><Link href="/"><CalendarCheck /><span>Today</span></Link></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarSection>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
    <SidebarInset><SidebarTrigger />{children}</SidebarInset>
  </CommandPalette>
</SidebarProvider>
```

The sidebar is 16rem wide; `style={{ "--sidebar-width": "15.25rem" }}` on the provider changes it. `useSidebar()` gives `state`, `isMobile`, `setOpenMobile` and `toggleSidebar`.

### Sign in

```jsx
<LoginForm brand={<Brand />} Link={NextLink}
  onSubmit={async ({ email, password, code }) => { await api("/auth/login", { email, password, otp_attempt: code }); router.replace(returnTo); }}
  onPasskey={async () => { await signInWithPasskey(); router.replace(returnTo); }} />   {/* throw an Error to show its message */}
```

### Theme switch

The web's light, dark or system choice. The server draws the person's choice from the first paint (a cookie, named for the app), and `ThemeSwitch` sets it:

```jsx
// app/layout.js (Next.js)
import { cookies } from "next/headers";
import { themeCookie, themeOf, themeAttribute } from "@seferdesign/brand";

const choice = themeOf((await cookies()).get(themeCookie("pm"))?.value);   // "light", "dark" or "system"
<html lang="en" data-theme={themeAttribute(choice)}>                        {/* no attribute for the system's */}

// a settings page (ThemeSwitch is a client component; a server page can render it)
import { ThemeSwitch } from "@seferdesign/ui";
<ThemeSwitch app="pm" initial={choice} />                                  {/* previews={false} leaves out the Light and Dark windows */}
```

`app` is the app's theme in the tokens: it names the cookie (`pm_theme`) and the colors the previews are drawn in. The helpers are in `@seferdesign/brand` (no React), for an app that draws its own switch: `themeCookie(app)`, `themeOf(value)`, `themeAttribute(choice)`, `themeCookieValue(app, choice)` (what to assign to `document.cookie`), `themeOptions`, and `themeSample(mode, theme)`, a theme's roles in one mode as the CSS variables for a `style` prop, so a preview is drawn in that mode whatever the page is in.

### Page shell

`@seferdesign/ui/shell` is the CSS every app's pages repeat, in `@layer base` and `@layer components` (an app's own classes and utilities win), written with `@apply` and the roles so it follows the theme:

| Classes | For |
| --- | --- |
| base | `scrollbar-gutter`, the border and outline colors, `body` in `background` and `foreground`, 16 px text fields under 48 rem (iOS does not zoom), reduced motion as a cut |
| `page-heading` (`h1`), `page-description`, `heading-actions` | A page's title on the left and its actions on the right |
| `section-heading` (`h2`), `section-note` | A section, one step down |
| `record-form`, `form-field`, `form-field-wide`, `form-label`, `form-help`, `form-error`, `form-section`, `form-actions`, `form-select` | A form: a label, its control and a line of help under it; two columns from 40 rem |
| `task-list`, `task-row`, `task-title`, `task-meta`, `task-actions` (`hover-actions`) | A list of rows: what it is on the left, what you can do on the right. `drop-target` outlines something while `data-over` is set; `data-snoozed` dims it, `data-leaving` folds it away |

### Lint

The accessibility rules every app runs, as a flat-config block (needs `eslint-plugin-jsx-a11y`, an optional peer):

```js
import { a11y } from "@seferdesign/ui/eslint";

export default [
  // ...
  a11y({ files: ["web/**/*.{js,jsx,mjs}"], controlComponents: ["FilterSelect", "SettingSelect"] }),   // the app's own form components
];
```

It is jsx-a11y's recommended rules with a label around `Input`, `Textarea`, `RichSelect`, `ColorPicker` (and the app's `controlComponents`) counted as associated (`assert: "either"`, `depth: 4`), and `no-autofocus` off for our own components (`ignoreNonDOM`). `rules` sets or turns off others.

`FilterBar` is a plain GET form (the choices live in the address): `<FilterBar action="/tasks" search={{ name: "q" }} active={filtered}>` with `RichSelect`s inside; pass the router's `Link` (`Link={NextLink}`) so Clear is a client navigation.

## Working on it

Source is in `src/`; there is no build step. Keep it free of anything an app owns: no app alias (`@/lib`), no framework import, no data fetching. A control that needs a role the brand does not have gets the role added to `tokens/tokens.json` in the same pull request. `npm test` at the repo root checks the package's peers, exports and palette; the controls themselves are checked by eye (and `swift test` for the Apple side). A release is the repo's: one tag and one version for both npm packages and the Swift products (`docs/maintaining.md`, "Releasing").
