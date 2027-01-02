# Figma and Doop

Neither reads this repo, so each gets a generated file. They are for starting or updating a design file; the tokens stay the source, so change the tokens or guidelines, rebuild, and re-apply. Never edit a Figma file or Doop canvas to be the source.

## Figma

`packages/figma/sync.js` makes the tokens Figma variables (Company, Base, one per app theme, Foundations) and brings them back in step when run again. Run it in a file with the Figma MCP's `use_figma`.

On a plan with one mode per collection (Starter) each theme becomes two collections, "<app> / Light" and "<app> / Dark"; with modes it is one collection with Light and Dark.

## Doop

- `packages/doop/<theme>.json` is a `create_tokens` batch (light as the default, dark as a theme).
- `packages/doop/guidelines.md` is a style guide for `set_guidelines`. It is built from `guidelines/`, without the sections only code needs (`CODE_ONLY` in `scripts/doop.mjs`), and must stay under Doop's 24,000 characters.

The brand identity and app icon designs live in a Doop canvas ([doop.vpn.rsefer.com/c/oRkgxNbITs](https://doop.vpn.rsefer.com/c/oRkgxNbITs)). It keeps its own token names, which differ from the shadcn-style roles here, so map ours onto them instead of adding a second set.
