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

Do this once, before the first calendar release. Nothing here is in the repo, because it lives on npmjs.com and GitHub, and the token below never goes in a file or a chat.

### 1. An account, with two-factor on

Sign up at [npmjs.com/signup](https://www.npmjs.com/signup) (use a company address), verify the email, and turn on two-factor authentication under *Account → Two-Factor Authentication* (an authenticator app or a security key; npm requires it to publish).

### 2. The `@seferdesign` scope

A scope is an organization on npm. On npmjs.com choose *Add Organization* from your profile menu, name it `seferdesign`, and pick the **free** plan (unlimited public packages). Both packages are public and the repository is public, so nothing is paid.

First check that the name is free: `npm view @seferdesign/brand` should say 404, and the organization name must be available. If `seferdesign` is taken, stop: every import in every app uses that scope, and the choice of another is a decision for the whole brand.

### 3. A token for the first publish

Trusted publishing (step 5) can only be set up on a package that already exists, so the first release uses a token:

1. npmjs.com → profile → *Access Tokens* → *Generate New Token* → **Granular Access Token**.
2. Name it `brand release (first publish)`, expiry **7 days**, allowed IPs empty.
3. *Packages and scopes*: **Read and write**, select the **@seferdesign** scope (a new package is covered because the scope is).
4. Tick *Bypass two-factor authentication* (CI cannot type a code) and generate. Copy the token once; npm will not show it again.
5. On GitHub: repository *Settings → Secrets and variables → Actions → New repository secret*, name **`NPM_TOKEN`**, paste the token.

### 4. The first release

```sh
npm run release -- --push
```

Watch the *Release* run on the repository's Actions tab. When it is green, `npm view @seferdesign/brand version` and `npm view @seferdesign/ui version` both print the version, and the GitHub release lists the tarballs.

### 5. Replace the token with trusted publishing

For each package (`@seferdesign/brand`, then `@seferdesign/ui`): npmjs.com → the package → *Settings* → *Trusted Publisher* → **GitHub Actions**, and enter:

| Field | Value |
| --- | --- |
| Organization or user | `SeferDesign` |
| Repository | `brand` |
| Workflow filename | `release.yml` |
| Environment | (empty) |

Then, on the same Settings page, set *Publishing access* to **Require two-factor authentication and disallow tokens**. Finally delete the `NPM_TOKEN` secret on GitHub and revoke the token on npmjs.com.

From the next release on, the workflow signs in to npm with its own identity: no token to store, rotate or leak, and the published packages carry a provenance badge linking back to the commit and workflow run.

(npm's menu labels move now and then; if one differs, look for the same words: *trusted publisher*, *GitHub Actions*, *granular access token*.)

## When it goes wrong

- **The workflow failed before publishing:** fix the cause on `main`, delete the tag (`git push origin :refs/tags/vX.Y.Z` and `git tag -d vX.Y.Z`), and release again; the number is reused because the tag no longer exists.
- **It published `@seferdesign/brand` but not `@seferdesign/ui`:** re-run the failed job. The version that is already on npm is skipped and the rest is published. Never delete a release from npm: a version number, once published, is not reusable.
- **A published version is bad:** release the fix as the next number. `npm deprecate @seferdesign/brand@2026.12.1 "use 2026.12.2"` marks the bad one.
- **`npm publish` says 403 or "provenance":** the token has expired, or trusted publishing is set but the workflow filename or repository does not match step 5 exactly.
- **Publishing from a laptop** (not needed; the workflow is the path): add `--provenance=false`, because provenance can only be signed by a supported CI.
