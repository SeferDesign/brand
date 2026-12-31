# Working in this repo

[AGENTS.md](../AGENTS.md) has the rules for working here. This is the routine.

## Building

Edit `tokens/tokens.json` (or a guideline), then `npm run build`. That rewrites the generated files in `packages/` (`npm/dist/`, `apple/Sources/SeferBrand/Generated/`, `figma/`, `doop/`); commit the result.

| Command | What it does |
| --- | --- |
| `npm run check` | Fails if the generated files are out of date (CI runs it too) |
| `npm test` | Every theme's contrast, the packaging of both npm packages and a render of every React control. Run `npm ci` first |
| `npm run gallery` | Writes `gallery/index.html`: every React control on one page, light and dark |
| `BRAND_SNAPSHOTS=<folder> swift test --filter snapshots` | PNGs of the SeferUI controls, light and dark, drawn off screen (icons are blank) |
| `swift test` | The Swift package. CI does not run it, so run it before merging a Swift change |
| `swift build --target SeferBrand -Xswiftc -application-extension` | That `SeferBrand` still links into a widget or share extension |

The npm package copies the guidelines, logos and icons in when it is packed. `packages/ui/` and `packages/apple/Sources/SeferUI/` are written by hand (nothing to build): a new token role and the control that uses it are one pull request. A new control also goes in `test/gallery.jsx` (the test says so) and in `SnapshotTests.swift`.

## Releasing

One tag and one version cover everything: `@seferdesign/brand`, `@seferdesign/ui` and the Swift products `SeferBrand` and `SeferUI`. The version is the date, `YEAR.MONTH.N` (`2026.12.1` is the first release of December 2026; nothing is zero-padded, because npm and SwiftPM read the tag as semver). A change to only one package (a UI-only fix, say) still gets one, so "pm is on brand 2026.12.2" describes the whole look.

```sh
npm run release -- --push      # check, test, swift test and build, write the version, commit "Release vX", tag, push
```

`--dry-run` shows the version and what stands in the way. Pushing the tag runs `.github/workflows/release.yml`: it publishes both npm packages to [npmjs.org](https://www.npmjs.com/org/seferdesign) (brand, then ui; with provenance; a version already there is skipped, so a failed run can be run again) and creates the GitHub release with both tarballs. It does not build Swift: the release script has done that on your Mac. Swift needs no publishing: SwiftPM reads the tag.

[RELEASING.md](../RELEASING.md) has the npmjs.org setup (trusted publishing, so there is never a token) and what to do when a release fails.

## Updating the projects

`projects.json` lists the projects that use the package.

- `npm run sync` reports where each stands, and `npm run sync -- --help` shows how to update one. It never commits.
- To roll a release out to every project, with the code changes and a pull request each, run the `/brand-sync` skill (`.claude/skills/brand-sync/`). It uses `brand adopt` for a project that has not adopted the package yet ([adopting.md](adopting.md)).
- A project whose app has no theme in the tokens has to get one (and a release) before it can adopt the package.
- Every January the year in the version moves, so an app's range (`^2026.12.1`) does too: that is an ordinary sync.

## A new app

A new app is `apps.<name>` in the tokens plus an icon: the steps are in [guidelines/brand.md](../guidelines/brand.md). It then gets `css/<name>.css`, `BrandTheme.<name>` and an entry in the JS themes.
