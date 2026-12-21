# The style

## Two layers

The **base** theme is what every app shares: neutrals, status colors, radius, fonts and motion, with ink as `primary`. An **app** theme changes only its accent (`apps.<app>.theme`), and `primary` is that accent. Role names follow shadcn/Tailwind (`background`, `muted-foreground`, `sidebar-primary`), and web and Apple use the same names.

The company's own palette (`company`) is for seferdesign.com and print, not for an app's chrome. The reasons and rules are in [guidelines/design.md](../guidelines/design.md); the values are in `tokens/tokens.json`, and where the two disagree the tokens win.

## Status colors

A client's or project's status has three roles, in both packages: `status-active` (`theme.statusActive`, `bg-status-active`), `status-paused` and `status-done`.

`Brand.status("paused")` (Swift) and `statusColor("paused", "pm", "dark")` (JS) pick the one for a status name; anything but active and paused is done. They are marks (a dot beside the label), not text.

## Icons: Lucide

Every app draws its icons from [Lucide](https://lucide.dev), never an SF Symbol. This repo does not carry them: it names the set, and each app brings its own.

- **Web:** `lucide-react`, a peer dependency of `@seferdesign/ui`.
- **Apple:** an asset catalog built from `lucide-static` ([apple.md](apple.md#what-an-apple-app-generates)), drawn by `Lucide("bell")`, `Label("Title", icon: "bell")` and `Button("Title", icon: "bell") { }` (with `.menuIcons()` on a menu).

Where each platform gets them and how to use them: [guidelines/icons.md](../guidelines/icons.md).
