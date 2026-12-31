# Releasing

One command cuts a release, one tag publishes it:

```sh
git checkout main && git pull
npm run release -- --push     # checks, tests, swift test and build, writes the version, commits, tags, pushes
```

`--dry-run` shows the version and what stands in the way, and changes nothing. Without `--push` the release is committed and tagged locally, and the script prints the `git push` that publishes it. Never tag by hand: the tag has to match the version in both `package.json` files, and the workflow refuses a tag that does not.

## The version

A calendar version, `YEAR.MONTH.N`: `2026.12.1` is the first release of December 2026, `2026.12.2` the second, `2027.1.1` the first of January. The script works N out from the tags, so there is nothing to choose.

It is not `2026.12.001`: npm and SwiftPM both read the tag as [semver](https://semver.org), which does not allow a leading zero, so the month and the number are plain integers (`2026.1.1`, not `2026.01.001`). Every calendar release is newer than the `0.x` ones before it.

One version covers everything: `@seferdesign/brand`, `@seferdesign/ui` and the Swift products `SeferBrand` and `SeferUI`. A UI-only change still gets a new version, so "pm is on brand 2026.12.2" describes the whole look.

An app asks for `^2026.12.1` (npm) or "up to next major from 2026.12.1" (Xcode). Both mean "any 2026 release", so each January an app needs its range moved to the new year: `npm run sync` (or `/brand-sync`) does that along with every other update, so it is part of rolling a release out, not a surprise.

## What the tag does

`.github/workflows/release.yml` runs when a `v*` tag is pushed:

1. Refuses a tag that is not `vYEAR.MONTH.N`, or that does not match the version in `packages/npm/package.json` and `packages/ui/package.json`.
2. Runs `npm run check` and `npm test`.
3. Publishes `@seferdesign/brand`, then `@seferdesign/ui` (it peers on brand), to [npmjs.org](https://www.npmjs.com/org/seferdesign) with provenance. A version that is already there is skipped, so a run that failed halfway can be run again from the Actions tab.
4. Creates the GitHub release with generated notes and both tarballs attached.

The workflow has no Mac job (GitHub's `xcode-27` runner often never picked it up). `npm run release` runs the Swift checks on your Mac before it tags.

Swift needs no publishing: SwiftPM reads the tag from the public repository. There is no registry to sign up for.

## npmjs.org

The workflow signs in with its own identity (npm's *trusted publishing*), so there is no token anywhere. Each package (`@seferdesign/brand`, `@seferdesign/ui`) has this under *Settings* → *Trusted Publisher* → **GitHub Actions**:

| Field | Value |
| --- | --- |
| Organization or user | `SeferDesign` |
| Repository | `brand` |
| Workflow filename | `release.yml` |
| Environment | (empty) |
| Allowed actions | tick **Allow `npm publish`** (the workflow publishes directly; `npm stage publish` is always allowed but is not what it runs). Leave `npm dist-tag` unticked. |

## When it goes wrong

- **The workflow failed before publishing:** fix the cause on `main`, delete the tag (`git push origin :refs/tags/vX.Y.Z` and `git tag -d vX.Y.Z`), and release again; the number is reused because the tag no longer exists.
- **It published `@seferdesign/brand` but not `@seferdesign/ui`:** re-run the failed job. The version that is already on npm is skipped and the rest is published. Never delete a release from npm: a version number, once published, is not reusable.
- **A published version is bad:** release the fix as the next number. `npm deprecate @seferdesign/brand@2026.12.1 "use 2026.12.2"` marks the bad one.
- **`npm publish` says 403, 404 or "provenance" in the workflow:** trusted publishing is not set on that package, or the repository or workflow filename does not match the table above exactly (case matters).
- **Publishing from a laptop** (not needed; the workflow is the path): add `--provenance=false`, because provenance can only be signed by a supported CI.
