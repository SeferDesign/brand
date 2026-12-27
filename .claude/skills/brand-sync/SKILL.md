---
name: brand-sync
description: Bring the Sefer Design Co. projects listed in projects.json up to the latest release of the brand package and apply the style to them. Use when asked to sync, update, roll out or adopt the brand package or its guidelines, in one project or across all of them. Works from any repo.
---

# Brand sync

Rolls the latest release of this repo's npm packages (`@seferdesign/brand`, and `@seferdesign/ui` where a project uses it) and Swift package (`SeferBrand`, and `SeferUI` where an app links it; a `swift` client in `projects.json` asks for it in its `Package.swift`) out to every project in `projects.json`, one pull request per project. The mechanical part is `scripts/sync-projects.mjs`; the judgment part is an agent per project.

**Where the brand repo is.** `<brand>` is three folders above this skill's real directory (resolve symlinks: `realpath`). Run the commands below there (`git -C <brand>`, `npm --prefix <brand>`, `node <brand>/scripts/…`), whatever directory you started in.

**Which project.** Started inside a project listed in `<brand>/projects.json` (a worktree of it counts): sync only that project, unless the user names others or asks for all. Started in the brand repo or elsewhere: follow step 3 of section 1.

Never edit the brand repo during a sync: if a project needs a value the tokens lack, stop and report it (see "Stop and report").

## 1. See where things stand

1. `git -C <brand> fetch --tags`, then `node <brand>/scripts/sync-projects.mjs` (it only reports; add `--only <project>` for one). Show the user the result as a short table: project, client, current version or "not adopted", literals still in the code, and any warning.
2. There must be a release. If the report says "No release yet", stop: release first (`npm run release -- <patch|minor|major>`, then `git push origin main vX.Y.Z`, which is the user's to run or to approve). Never tag or publish on your own.
3. Decide the set: the projects the user named, else the one you started in, else every project that is behind or not adopted. A project marked `inactive` in `projects.json` is synced only when the user names it. Say which, and why any are left out. A project whose app has no theme in `tokens.json` ("no theme for …") cannot be adopted yet: its accent has to be added to the tokens and released first. That is a decision about the app's color, so ask the user which color rather than reading one out of the app.
4. A project's **first adoption** is a bigger change than an update (its own theme file and literals give way to the package). Do the first one on its own, show the user the PR, and start the rest only after they have seen it.

## 2. One agent per project

Start one agent per project, in parallel, each with the brief below (fill in the `<…>`). Each works in its own git worktree of the project, so nothing touches the user's checkout:

```
git -C <project dir> fetch origin
git -C <project dir> worktree add <project dir>-brand-sync -b brand-sync/v<version> origin/<default branch>
```

### Brief for each agent

> You are bringing **<project>** up to brand package **v<version>** (`<brand repo path>`). Work only in the worktree `<worktree>`; don't touch the main checkout or the brand repo. Read the project's `AGENTS.md` first and follow it, plus the brand repo's `guidelines/` (`README.md` is the index).
>
> 1. Run `node <brand repo>/scripts/sync-projects.mjs --only <project> --path <worktree> --apply` (add `--offline` if there is no network). It sets the dependency and runs the project's checks. Its output lists the literal colors and icons still in the code.
> 2. **If a client is not adopted yet**, adopt it. From the brand repo run `npm run --silent adopt -- <theme> <worktree>` (`--ui` where the project has its own copy of a shared control; `--dry-run` first if unsure). It does the mechanical part and never commits: the npm dependency and the `@import` lines (web), the Swift package reference in the `.pbxproj`, `SeferBrand` linked to the application targets, `import SeferBrand` where its symbols are used and `.brandTheme(.<theme>)` on each scene's root view (Apple), and the `AGENTS.md` section. Read what it lists under "Needs a person" (a widget or share extension to link with `--target`, a scene it could not edit, a project that does not use npm) and finish that by hand. Then replace the project's own copy of the theme (its CSS variables, its theme type) with the package's, and delete what they replace.
> 3. **Replace literals** the report lists: colors become roles (`--primary`, `bg-muted`, `theme.mutedForeground`), type and radius come from the tokens, and an SF Symbol or other icon set becomes a Lucide icon (see `guidelines/icons.md`). Keep behavior and layout the same; where a literal has no matching role, don't invent one.
> 3a. **Replace the project's own copy of a shared control** (a color picker, a rich select or menu picker, the grouped menu wrapper, a hairline, chip, group strip, filter bar, the arrival motion) with `@seferdesign/ui` (web) or `SeferUI` (Apple; link the product to the app target), and delete the copy. The list is in `guidelines/interface.md`. Keep behavior the same; if the shared control lacks something the app's copy had, stop and report it.
> 3b. **Enforce it.** Add the lint from `docs/enforcing.md` to the project's own `lint`: the `brandLiterals` ESLint block (web), the Stylelint config if it lints CSS, and `brand literals <dir> --kind <web|apple>` per client, with a `.brand-literals.json` written by `--update` once the literals above are replaced (what is left is a baseline that only goes down; never raise it). Skip nothing the report listed without saying why.
> 4. `brand adopt` added the `AGENTS.md` section if it was missing; drop any rule the project's `AGENTS.md` now duplicates from the guidelines.
> 5. Run the project's checks again (its `verify` list in `projects.json`). For anything that changes how a screen looks, run the app and check light and dark (and phone width where there is a compact layout); take screenshots for your report but don't commit them.
> 6. Commit on the branch with a clear message ending `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`, push it, and open a pull request whose description says what changed, what was verified and how, and what is left, ending `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Don't merge, tag or publish.
>
> **Stop and report** (don't work around it) if: a role or token the project needs is missing; the app's theme is not in the tokens; its checks fail for a reason unrelated to the brand package; or the change would alter behavior. Say exactly what is needed from the brand repo.
>
> Your last line: `PR <url>, head <sha>, checks <pass|fail>`, or `STOPPED: <what is needed>`.

## 3. Report

Collect each agent's last line and give the user one table: project, PR, checks, and anything stopped with what it needs. Mention the open worktrees (`<project dir>-brand-sync`); remove one with `git -C <project dir> worktree remove <path>` only after its PR is merged or closed and the user agrees.

## Stop and report

Things for the brand repo, never fixed from a project: a missing token or role, a new app theme, a guideline that is wrong. List them for the user; once they are in the tokens, release and run the sync again.
