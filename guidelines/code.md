# Working in an app

Rules for people and AI agents changing an app's repo.

- **Nothing about the owner goes in a tracked file**: names, emails, domains, account and zone ids, the GitHub repo, internal addresses, branding. They come from `.env` (documented in `.env.sample`), the cloud's secrets, or CI variables. Tests and docs use `example.com` and made-up names. A bundle or launchd identifier is the one exception.
- **Keep every client in step.** A feature or change goes to every client that has the screen (web, Mac, iPhone, iPad), plus its docs, with the same names and the same order of things. If one should not get it, say which and why in the PR.
- **Wording.** In anything a person reads (the apps, the command line, docs, API messages) say "AI", not "Claude" or another product. Name the product only where it matters: connecting or setting it up, model names, provider names. Code identifiers keep their names.
- **Use the brand package.** Colors, type, radius and motion come from `@seferdesign/brand` / `SeferBrand` (design.md), never a literal; icons from Lucide (icons.md). If a value is missing, add it to the tokens in the brand repo, not to the app. This is enforced in the app's lint and CI (`docs/enforcing.md` in the brand repo): `brand/no-color-literals` for JS, the Stylelint config for CSS, and `brand literals` for web and Apple, which fails above the app's baseline; a color that is data (a client's color) says so in a `brand-allow` or eslint-disable comment. Never raise a baseline to make a check pass.
- **Show your work.** For a change to how something looks, check it in the running app, in light and dark and at phone width where the screen has a compact layout, and show a screenshot in the reply. Do not commit screenshots or embed them in a pull request.
- **Test before saying done.** Run the app's tests; and for what you changed, use it. A control or screen is not done until it meets accessibility.md.
- **Say when you are blocked.** End with what is needed from the person, one concrete action per item, the quickest first.
