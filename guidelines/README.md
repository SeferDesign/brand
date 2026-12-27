# Guidelines

How every Sefer Design Co. app looks and behaves, so a new app starts in the family and an existing one stays there. They are the rules that hold across apps; an app's own `AGENTS.md` keeps the rules that are only its own (its screens, its launcher, how its tests run).

| File | What it settles |
| --- | --- |
| [brand.md](brand.md) | The company's identity, and how an app's icon belongs to it |
| [design.md](design.md) | Look, color, type, shape, motion, and light and dark |
| [calm.md](calm.md) | The quieter layout replacing parts of design.md, app by app (not in the Doop style guide) |
| [interface.md](interface.md) | Menus, pickers and other controls that every app builds the same way |
| [ux.md](ux.md) | What to leave out: text, repeated facts, badges, buttons |
| [accessibility.md](accessibility.md) | What every control and screen has to do |
| [icons.md](icons.md) | Lucide, and how each platform draws it |
| [code.md](code.md) | Working in an app's repo: what stays out of it, wording, keeping clients in step (not in the Doop style guide) |

The tokens (`tokens/tokens.json`) are the values; these files are the reasons and the rules for using them. Where the two disagree, the tokens win and the guideline is the bug.

## Using them

In an app's `AGENTS.md`, point at them rather than copying them, so there is one version:

```md
## Brand and style
- Follow the Sefer Design Co. guidelines in `node_modules/@seferdesign/brand/guidelines/` (npm), or
  https://github.com/SeferDesign/brand/tree/main/guidelines (Swift apps). Take colors, type, radius and motion from the brand
  package (`BrandTheme`, CSS variables), never a literal value, and icons from Lucide.
- Where this file and the guidelines disagree, this file wins for this app; say so in the PR so the guideline can change.
```

They are also published, minus code.md, as a style guide for Doop canvases (`packages/doop/guidelines.md`, built by `npm run build`).
