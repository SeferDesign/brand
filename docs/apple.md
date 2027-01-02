# Apple: `SeferBrand`

A Swift package. It requires iOS 27 and macOS 27 (Xcode 27, Swift tools 6.4); there is no support for older systems. (`brand adopt` does the setup for you: [adopting.md](adopting.md).)

```swift
.package(url: "https://github.com/SeferDesign/brand.git", from: "<latest release>")   // https://github.com/SeferDesign/brand/releases/latest, without the "v"
// target: .product(name: "SeferBrand", package: "brand")
```

## Using the theme

```swift
import SeferBrand

ContentView().brandTheme(.pm)                       // tints controls and sets the theme in the environment

@Environment(\.brandTheme) private var theme
Text("Hi").foregroundStyle(theme.mutedForeground)   // follows light and dark
Text("Hi").font(BrandFont.title)
```

Outside a view (a menu bar item, a floating panel, a model), or to avoid an `@Environment` in every view, set the theme once and read it from `Brand`:

```swift
Brand.use(.pm)                                      // once, when the app starts
Text("Hi").foregroundStyle(Brand.mutedForeground)   // a role, anywhere
Lucide("bell", size: 14 * BrandFont.scale)          // sizes beside text grow 1.1x on iPhone and iPad
```

## What an Apple app generates

An asset catalog and an accent color cannot ship inside a Swift package, so the npm package carries a `brand` command that writes them from the tokens. It needs only Node.

```sh
npx @seferdesign/brand lucide icons.txt --out PM/Assets.xcassets/Lucide   # the Lucide catalog: one image set per name in the app's list
npx @seferdesign/brand accent pm --out PM/Assets.xcassets                  # AccentColor.colorset: the app's primary, light and dark
```

- `icons.txt` is the app's own list of Lucide names (`plus-bold` is `plus` with a stroke of 3, `search-medium` 2.5, `heart-filled` filled in). The catalog is built from the `lucide-static` in the tokens (`icons.staticVersion`), and an icon that leaves the list leaves the catalog.
- `accent` takes the app's name in the tokens; an app with no theme yet gets the base's ink. Set the target's accent color name to `AccentColor` (Xcode's default) and the Mac takes its system accent and text caret from it.
- Both commands rewrite only what changed, so run them from a `make` target and commit the result.

## Widgets and share extensions

`BrandFont` sizes follow Dynamic Type on iPhone and iPad; `BrandFont.sized(17, weight: .semibold)` makes a size the set does not have that does too. AppKit and UIKit text takes the same styles from `BrandFont.native(.body)` and `BrandFont.nativeSized(_:)`. Anything typed into uses `BrandFont.input` (17 pt on iPhone and iPad, 14 on the Mac), `.native(.input)` in UIKit. A widget that only calls `Brand.use` also sets `.brandTheme(…)` on views that hold SeferUI controls, which read the environment. `BrandLayout` has the three corners (`radius`, `radiusMedium`, `radiusSmall`) and `BrandMotion.quickFade` is the fade of a control lighting up.

`SeferBrand` is safe in an app extension: it uses no API that extensions lack, and CI builds it with `-application-extension` (macOS and iOS). A widget or share extension target links the `SeferBrand` product like the app does, and gets the same roles, `BrandFont` sizes (`.small`, `.tiny`, `.title`...) and status colors, in place of `Color.orange`, `.red` and system text styles. In a widget, an urgent or late mark is `danger` and work under way is `in-progress`.

An extension is a process of its own, so two things differ:

- Call `Brand.use(.pm)` in its entry point (or read `BrandTheme.pm` directly), because the theme the app set is not shared.
- A target that draws `Lucide("bell")` needs the icon in its own asset catalog: build it with `brand lucide` (above), or share the app's catalog folder with the target.

## Controls

`SeferUI` is the same set of controls as the web's: [controls.md](controls.md).
