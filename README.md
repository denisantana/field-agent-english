# Field Agent: English Trainer

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![ci](https://github.com/denisantana/field-agent-english/actions/workflows/ci.yml/badge.svg)](https://github.com/denisantana/field-agent-english/actions/workflows/ci.yml)

A gamified, self-hostable English vocabulary trainer for Indonesian speakers — built with **zero build step and zero runtime dependencies**. Plain HTML, CSS, and JavaScript; drop it on any Node-capable host (or even open it from a folder) and it runs.

**Live demo:** https://lab.modest.id/field-agent/ — *Workplace English Trainer*

| Mission lobby | Settings & Data |
|---|---|
| ![Mission lobby](docs/field-agent-lobby.png) | ![Settings & Data](docs/field-agent-settings.png) |

## Features

- **🎯 Context Sniper** — match Bahasa Indonesia clues + office scenario to the right word in 15s, with an optional type-the-answer hard mode
- **🎙️ Voice Briefing** — listen at normal or 0.75x, shadow the stress pattern, speak via microphone or self-check
- **🪤 Context Trap** — pick the natural sentence over awkward collocations
- **⏱️ 60s Rapid Mix** — a sprint alternating sniper + trap prompts
- **🗣️ Articulation & Stress Lab** — 3-2-1 out-loud drills and Rescue Line Reflex
- **🎭 Shadowing Conversation Mode** — real-office scripts (standup, war room, pushback) in Echo or Play-Your-Role mode, plus custom script builder
- **📚 Word Bank** — full vocabulary table with mastery tracking (Baru → Lagi Belajar → Jago), per-word delete, audio playback
- **🇮🇩 i18n** — Bahasa Indonesia (gaul) by default, English companion, extensible to more languages
- **📦 Word packs** — import/export vocabulary in a documented JSON format; pack auto-unlocks on import
- **💾 Local progress** — XP, streaks, and per-word mastery persisted in `localStorage`; export/import full backup
- **🔧 Configurable environment** — "Workplace" is the default context, but users can rename it (hospital, retail, campus…) in Settings
- **📈 Optional visitor counter** — the bundled server counts unique visitors and pings Telegram once per new visitor

## Quick start

```bash
node server.js          # → http://localhost:8080
# or a custom port:
PORT=8931 node server.js
```

That's it — no `npm install`, no build. The app also works when opened statically (`index.html` in a browser); the server only adds the `/api/visit` counter.

### Optional: Telegram visitor notifications

```bash
TG_BOT_TOKEN=123:your-token TG_CHAT_ID=your-chat-id node server.js
```

`server.js` reads `PORT`, `TG_BOT_TOKEN`, `TG_CHAT_ID`, and `GIT_SHA` straight from the process environment — it does **not** auto-load `.env` files. For production, the systemd unit loads `/etc/field-agent.env` (see `deploy/field-agent.env.example`); for local dev, export the vars inline as above.

## Project structure

```
index.html      markup only
styles.css      custom styles (Tailwind via CDN on top)
config.js       branding, environment name, analytics endpoint, defaultLang
data.js         built-in vocabulary (sprint 1 only: words 1–100) + drills + shadowing scenarios
i18n.js         UI dictionaries (id / en)
app.js          all application logic (JSDoc-typed, checkJs)
types.d.ts      typedefs for editor checkJs (no build)
jsconfig.json   checkJs config — browser code only; server.js excluded (no Node typings)
server.js       zero-dep static host + /api/visit + /api/health
scripts/check.mjs  repo sanity checks (i18n parity, DOM ids, pack validity)
deploy/         systemd unit, nginx config, env example
docs/           screenshots
sprint-2-expansion-pack-101-200.json   example importable word pack
```

## Word pack format

Vocabulary ships and imports in this envelope (see `sprint-2-expansion-pack-101-200.json` for a full 100-word example):

```json
{
  "app": "Field Agent",
  "packName": "Sprint 2 — Expansion Pack",
  "version": 2,
  "customWords": [
    {
      "id": "w101",
      "word": "recalibrate",
      "category": "Planning",
      "idTranslation": "menyesuaikan ulang",
      "pronunciationHint": "re-CA-li-brate",
      "contextTag": "Q2 planning",
      "goodSentence": "Let's recalibrate our Q2 targets after the client update.",
      "trapSentence": "Let's recalibrate the coffee machine before the meeting.",
      "sourcePack": "sprint2"
    }
  ]
}
```

Import it in the app via **⚙ Setting & Data → Impor Save / Pack**, or bulk-paste pipe lines: `word | indo | Category | STRESS | example`.

## Internationalization

UI strings live in `i18n.js` under `window.I18N`. To add a language:

1. Copy the `en` block, translate the values.
2. Add your language code and display name to `window.I18N_NAMES`.
3. Users pick it in **⚙ Setting & Data → Bahasa Tampilan**.

## Configuration

`config.js` exposes:

```js
window.APP_CONFIG = {
  appName: "Field Agent",
  environmentName: "Workplace",   // default context (users can override in Settings)
  defaultLang: "id",
  subject: "English Trainer",
  analytics: { endpoint: "/api/visit" }  // null to disable
};
```

## Deployment

CI + deploy workflows for a VPS (git-pull + systemd + auto-rollback) live in `.github/workflows/` with the server configs in `deploy/` — tested on a Contabo VPS behind nginx + certbot. See `deploy/field-agent.service` and `deploy/nginx-field-agent.conf`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Word packs, new languages, and drill ideas are all welcome.

## License

[MIT](LICENSE) — © Deni Budhi Santana (modest.id). The "Field Agent" name and modest.id branding are not granted by this license.
