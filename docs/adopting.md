# Adopting the brand in an app

One command does the mechanical part, then a person reviews the rest.

```sh
cd ~/sites/sdc/<app>
npx @seferdesign/brand adopt <app>    # <app> is its name in the tokens (pm, doors, ...); --ui also takes the shared controls
```

It finds the app's clients itself and does the setup described in [web.md](web.md) and [apple.md](apple.md), once and never twice: run it again and it lists what is already there. `--dry-run` shows the plan and changes nothing, and it never commits.

| Client | What it does |
| --- | --- |
| Web (a Tailwind v4 stylesheet) | `npm install @seferdesign/brand` (in the right workspace; `--ui` adds `@seferdesign/ui`), and the `@import` lines for the theme and the roles after `@import "tailwindcss"` |
| Apple (an Xcode project) | The Swift package reference in the `.pbxproj`, `SeferBrand` linked to every application target (`--target` names others, such as a widget; `--ui` adds `SeferUI`), `import SeferBrand` in the files that use its symbols, and `.brandTheme(.<app>)` on the root view of each scene |
| Both | The "Brand and style" section in `AGENTS.md`, the one from the [guidelines index](../guidelines/README.md) |

## Before you run it

The app's theme must exist in the tokens first. A new app's accent is a decision: see "A new app" in [guidelines/brand.md](../guidelines/brand.md).

## What is left for the review

The command ends by listing it. It is judgment, not mechanics:

- The app's own colors, fonts, icons and copies of shared controls give way to roles, Lucide and `@seferdesign/ui` / `SeferUI`.
- Wire `brand literals` into the app's CI ([enforcing.md](enforcing.md)).
- A widget or share extension is named in the output rather than linked ([apple.md](apple.md#widgets-and-share-extensions)).
- A Swift scene whose content ends in an `if` is left for a person.

From this repo, `npm run adopt -- <app> <dir>` runs the checkout's own copy, which is how `/brand-sync` adopts a project.
