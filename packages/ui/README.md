# @seferdesign/ui

The controls every Sefer Design Co. web app builds the same way ([guidelines/interface.md](../../guidelines/interface.md)), so an app imports them instead of writing its own. They are drawn with the roles of [`@seferdesign/brand`](../npm) through Tailwind v4 (`bg-popover`, `text-muted-foreground`, `border-divider`), so they follow the app's theme and light and dark.

React, Radix and lucide-react are **peer dependencies of this package only**: `@seferdesign/brand` stays tokens, CSS, JS and guidelines with no React. The Apple twin is the `SeferUI` product of the Swift package (`packages/apple`); the names match.

| Here | Apple | What |
| --- | --- | --- |
| `ColorPicker` | `ColorField` | Swatches, none, any color and a hex field. Never a bare text box for a color. |
| `RichSelect` | `RichMenuPicker` | A select whose options carry a mark and a second line; `compactValue` shrinks it to its icon in a row of filters. |
| `SourceLogo`, `ColorDot`, `Avatar` | `SourceLogo`, `RichMenuPicker.Mark` | The marks: a source's logo, a color dot, a person's picture. |
| `DropdownMenu…`, `DropdownMenuGroups` | `MenuGroups`, `MenuGroup` | Menu parts; the grouped wrapper skips empty groups and never doubles a divider. |
| `Hairline`, `Chip`, `GroupStrip`, `FilterBar` | `Hairline`, `Chip`, `GroupStrip`, `FilterBar` | Layout. |
| `motion-arrive`, `motion-fade` (CSS) | `reveal`, `pressFeel`, `pop` | Arrival motion. |

## Use it

```sh
npm install @seferdesign/ui @seferdesign/brand react react-dom @radix-ui/react-dropdown-menu lucide-react
```

```css
@import "tailwindcss";
@import "@seferdesign/brand/css/pm";
@import "@seferdesign/brand/tailwind";
@import "@seferdesign/ui/css";                           /* motion-arrive and motion-fade */
@source "../node_modules/@seferdesign/ui/src";           /* Tailwind has to see the classes the controls use */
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

`FilterBar` is a plain GET form (the choices live in the address): `<FilterBar action="/tasks" search={{ name: "q" }} active={filtered}>` with `RichSelect`s inside; pass the router's `Link` (`Link={NextLink}`) so Clear is a client navigation.

## Working on it

Source is in `src/`; there is no build step. Keep it free of anything an app owns: no app alias (`@/lib`), no framework import, no data fetching. A control that needs a role the brand does not have gets the role added to `tokens/tokens.json` in the same pull request. `npm test` at the repo root checks the package's peers, exports and palette; the controls themselves are checked by eye (and `swift test` for the Apple side). A release is the repo's: one tag and one version for both npm packages and the Swift products (README, "Releasing").
