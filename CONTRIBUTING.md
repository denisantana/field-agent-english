# Contributing

Thanks for your interest! This project is intentionally dependency-free — plain HTML/CSS/JS, no build step — so contributing is easy to start.

## Ways to contribute

- **Word packs** — author a pack in the format shown in `sprint-2-expansion-pack-101-200.json` and share it (open a Discussion or attach it to an issue)
- **Languages** — add a new UI dictionary in `i18n.js` (copy the `en` block, translate, add the code to `I18N_NAMES`)
- **Scenarios & drills** — add shadowing scenarios or articulation drills in `data.js`
- **Bug reports & features** — use the issue tracker; screenshots help a lot for UI issues

## Development

```bash
node server.js          # local server on :8080
node scripts/check.mjs  # i18n parity, DOM-id wiring, pack validity — must pass
for f in config.js data.js i18n.js app.js server.js; do node --check "$f"; done
npx -p typescript tsc -p jsconfig.json  # optional: run the same checkJs your editor shows
```

There is no `npm install`, no bundler, and no framework. Keep it that way — PRs adding a build step or runtime dependencies will be discussed before merged.

## Ground rules

- Vanilla JS only; type via JSDoc (`jsconfig.json` + `types.d.ts` provide checkJs in editors; `server.js` is excluded since it's a Node script and the repo carries no Node typings)
- All user-facing UI strings go through `i18n.js` (`data-i18n` attributes in HTML, `t()` in JS) — add keys to **every** language
- Built-in vocabulary is frozen at sprint 1 — `CORE_100_WORDS` in `data.js` stays exactly ids 1–100. New words belong in importable JSON packs; `scripts/check.mjs` enforces this
- Content changes to `data.js` need a `CONTENT_VERSION` bump in `app.js` (it re-seeds the localStorage store)
- Never commit `visitors.json`, `node_modules/`, or any Telegram tokens/secrets

## Pull requests

1. Fork, branch off `main`, keep the diff focused.
2. Run the checks above.
3. Describe the *why*, not just the what.

By contributing you agree to the MIT license and the [Code of Conduct](CODE_OF_CONDUCT.md).
