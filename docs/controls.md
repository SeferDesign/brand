# Shared controls

The controls that [guidelines/interface.md](../guidelines/interface.md) says every app builds the same way ship here, so an app imports them instead of writing its own. They are drawn with the roles from the tokens, so they follow the app's theme.

| Control | Web (`@seferdesign/ui`) | Apple (`SeferUI`) |
| --- | --- | --- |
| Color picker (swatches, none, any color, hex) | `ColorPicker` | `ColorField` |
| Rich select, with source-logo, color-dot and avatar marks | `RichSelect` | `RichMenuPicker` |
| Grouped menu wrapper (skips empty groups, never doubles a divider) | `DropdownMenuGroups` | `MenuGroups` |
| Hairline, capsule Chip, GroupStrip, FilterBar | same names | same names |
| Arrival motion | `motion-arrive`, `motion-fade` (CSS) | `reveal`, `pressFeel`, `pop` |
| Light / dark / system switch | `ThemeSwitch` | web only |
| Basic components: `Button`, `Badge`, `Alert`, `Card`, `Empty`, `Table`, `Tabs`, `Textarea`, `Kbd`, `Skeleton`, `Spinner`, `Toaster`, `PageHeading` | yes | web only |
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
```

Source logos come from the app's asset catalog (`LogoGitHub`, `LogoClickUp`, `LogoLinear`, `LogoJira`, `LogoBitbucket`), as the Lucide icons do.

## Why four pieces are web only

- **The basic components:** SwiftUI has its own `Button`, `GroupBox`, `Table`, `TabView` and `ProgressView`, drawn by `BrandTheme`. `PageHeading` is the screen's navigation title.
- **`ThemeSwitch`:** the cookie and `data-theme` are the web's; an Apple app keeps its own appearance setting.
- **The shell CSS:** class names, where SwiftUI has `BrandTheme` and `BrandLayout`.
- **The ESLint block.**
