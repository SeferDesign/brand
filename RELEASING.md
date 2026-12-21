# Releasing

One command cuts a release, one tag publishes it:

```sh
git checkout main && git pull
npm run release -- --push     # checks, tests, swift test, writes the version, commits, tags, pushes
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
5. In a second job on the macOS 27 runner: `swift test`, then a throwaway package that depends on this tag from GitHub and builds `SeferBrand` and `SeferUI`, the way Xcode will in an app.

Swift needs no publishing: SwiftPM reads the tag from the public repository. There is no registry to sign up for.

## One-time setup: npmjs.org

Do this once, before the first calendar release. It is the same setup as `sdc-build-wp`: no token anywhere. The workflow signs in to npm with its own identity (npm calls this *trusted publishing*), which npm is told to accept on each package's settings page.

### 1. An account, with two-factor on

Sign up at [npmjs.com/signup](https://www.npmjs.com/signup) (use a company address), verify the email, and turn on two-factor authentication under *Account → Two-Factor Authentication* (an authenticator app or a security key; npm requires it to publish).

### 2. The `@seferdesign` scope

A scope is an organization on npm. On npmjs.com choose *Add Organization* from your profile menu, name it `seferdesign`, and pick the **free** plan (unlimited public packages). Both packages are public and the repository is public, so nothing is paid.

First check that the name is free: `npm view @seferdesign/brand` should say 404, and the organization name must be available. If `seferdesign` is taken, stop: every import in every app uses that scope, and the choice of another is a decision for the whole brand.

### 3. The first publish, from your laptop

Trusted publishing is switched on in a package's settings, and a package has settings only once it exists, so each package needs one publish by hand. Use a release that is already tagged, so no new version is spent:

```sh
npm login                              # opens the browser; asks for your two-factor code
git checkout v0.2.6                    # any existing release
(cd packages/npm && npm publish --access public --provenance=false)
(cd packages/ui  && npm publish --access public --provenance=false)
git checkout main
```

`--provenance=false` is because provenance can only be signed by CI (the packages ask for it, since the workflow publishes them); the CI releases carry it. If npmjs.com lets you set up a trusted publisher on a package that does not exist yet, skip this step.

### 4. Trusted publishing

For each package (`@seferdesign/brand`, then `@seferdesign/ui`): npmjs.com → the package → *Settings* → *Trusted Publisher* → **GitHub Actions**, and enter:

| Field | Value |
| --- | --- |
| Organization or user | `SeferDesign` |
| Repository | `brand` |
| Workflow filename | `release.yml` |
| Environment | (empty) |
| Allowed actions | tick **Allow `npm publish`** (the workflow publishes directly; `npm stage publish` is always allowed but is not what it runs). Leave `npm dist-tag` unticked. |

Optionally, on the same page, set *Publishing access* to **Require two-factor authentication and disallow tokens**: nothing then can publish except you at a keyboard and this workflow. `sdc-build-wp`'s settings page (npmjs.com → sdc-build-wp → Settings) shows the same fields filled in.

### 5. The first calendar release

```sh
npm run release -- --push
```

Watch the *Release* run on the repository's Actions tab. When it is green, `npm view @seferdesign/brand version` and `npm view @seferdesign/ui version` both print `2026.12.1` (or the month's number), the packages show a provenance badge, and the GitHub release lists the tarballs. Every release after that is the same one command.

(npm's menu labels move now and then; if one differs, look for the same words: *trusted publisher*, *GitHub Actions*.)

## When it goes wrong

- **The workflow failed before publishing:** fix the cause on `main`, delete the tag (`git push origin :refs/tags/vX.Y.Z` and `git tag -d vX.Y.Z`), and release again; the number is reused because the tag no longer exists.
- **It published `@seferdesign/brand` but not `@seferdesign/ui`:** re-run the failed job. The version that is already on npm is skipped and the rest is published. Never delete a release from npm: a version number, once published, is not reusable.
- **A published version is bad:** release the fix as the next number. `npm deprecate @seferdesign/brand@2026.12.1 "use 2026.12.2"` marks the bad one.
- **`npm publish` says 403, 404 or "provenance" in the workflow:** trusted publishing is not set on that package, or the repository or workflow filename does not match step 4 exactly (case matters).
- **Publishing from a laptop** (not needed; the workflow is the path): add `--provenance=false`, because provenance can only be signed by a supported CI.
