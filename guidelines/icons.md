# Icons

**Every app draws its icons from [Lucide](https://lucide.dev)**, never an SF Symbol, another set, or an emoji. One set is what makes the apps look related. This repo does not carry the icons: it names the set (`icons` in `tokens/tokens.json`), and each app brings the ones it uses.

## Where an app gets them

| Platform | Use |
| --- | --- |
| Web (React) | `lucide-react` (a peer dependency of `@seferdesign/ui`; the brand package itself has no React): `import { Bell } from "lucide-react"`. |
| Web (anything else), email, WordPress | `lucide-static`: its `icons/<name>.svg` files (`currentColor`, 24 px). |
| Apple | An asset catalog in the app, with one image set per icon called `lucide-<name>`, built by `brand lucide` from `lucide-static` (SVG, black, 16 pt, template rendering, vector preserved). The brand package draws them: `Lucide("bell")`, `Label("Title", icon: "bell")`, `Button("Title", icon: "bell") { }`. |

Use the current Lucide. Icons are only added or redrawn now and then, so there is no version to keep in step; the command builds from the `lucide-static` named in the tokens (`icons.staticVersion`, `--lucide-version` to override); when an app updates `lucide-react`, rebuild its Apple catalog with the matching version if it wants the same drawing there.

A catalog has to be told which icons to carry, so an Apple app keeps its list of names in a text file (`icons.txt`: Lucide names separated by spaces or lines, `#` for a comment) and builds the catalog from it with `npx @seferdesign/brand lucide icons.txt --out <App>/Assets.xcassets/Lucide`. Do not copy a build script into the app. The web can use any Lucide icon, but **prefer one the Apple app already has**, and add it to the Apple list in the same change, so the clients stay in step.

Variants: `-filled` is the icon filled in, `-bold` a stroke of 3, `-medium` 2.5 (Lucide has one weight, 2). On the web with `lucide-react`, the equivalents are `fill="currentColor"` and `strokeWidth`.

## Use

- **Size 14** beside 14 pt text (`icons.size`); 16 in a menu or a toolbar; bigger only for an empty state. Stroke 2.
- An icon takes the color of the text beside it. Do not give an icon its own color unless it is a status.
- An icon next to text is decoration (hide it from assistive technology); an icon alone is a button and has a label (see accessibility.md).
- Every item of a menu has one (see interface.md).
- **Third-party logos are not Lucide.** A source's mark (GitHub, ClickUp, Linear, Jira) is that company's own asset, kept with the app, drawn as an image.

Lucide is ISC licensed (https://lucide.dev/license). An app that ships its icons keeps the license with them.
