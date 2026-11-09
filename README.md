# Anki Vocab Builder

Static web app (no build step) that generates vocab cards with AI and adds them to Anki via AnkiConnect.

**Deploy:** Vercel, Framework Preset `Other`, no build command. Live: https://anki-vocab-builder.vercel.app

## Setup
1. Install AnkiConnect (code `2055492159`) and keep Anki running.
2. Anki -> Tools -> Add-ons -> AnkiConnect -> Config: add your site origin (no trailing `/`) to `webCorsOriginList`. See [ankiconnect.config](ankiconnect.config). Restart Anki.
3. Open the site, go to Settings, enter your AI provider API key, pick Deck and Note Type.

## Notes
- Use Chrome, Edge or Firefox. Safari blocks HTTPS pages calling `http://127.0.0.1`. Chrome may ask for Local Network Access: click Allow.
- API keys are stored only in your browser's `localStorage`.
- Local providers (e.g. 9Router at `localhost:20128`) must run on your machine.
- Avoid `"*"` in `webCorsOriginList`: any website could then access your Anki.
