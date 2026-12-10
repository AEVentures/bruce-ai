# Bruce AI — status

Updated: 2026-12-10

## Live URLs

- Public site: https://aeventures.github.io/bruce-ai/
- Source repo: https://github.com/AEVentures/bruce-ai
- Backend worker: https://bruce-ai.mccastellano.workers.dev
- Social thumbnail: https://aeventures.github.io/bruce-ai/assets/og.png

## What exists

- Vite + React + TypeScript static frontend deployed to GitHub Pages through `.github/workflows/deploy.yml`.
- Cloudflare Worker backend using Workers AI model `@cf/meta/llama-3.3-70b-instruct-fp8-fast` through the `AI` binding. No API keys in the browser or repository.
- Public-source persona prompt grounded in Fiixx Foundation materials, the supplied Fiixx whiteboard strategy, public LinkedIn/search metadata, and public Bruce/Fiixx press materials.
- Interactive photographic portrait (`public/assets/bruce-portrait.webp`) animated in-browser with breathing, head motion, blinking, eye-light movement, mouth micro-motion, and speaking/thinking/listening states.
- Text chat, browser speech input where supported, browser speech synthesis output. Voice is an approximation, not Bruce's cloned voice.
- Offline verified-knowledge fallback if the AI endpoint is unavailable; visibly labeled in the UI.
- 1200×630 social card at `public/assets/og.png`, generated from `public/og-preview.html` with Playwright.

## Verification completed

- `pnpm build` — passed.
- `pnpm test` — passed, 4 tests.
- `pnpm worker:typecheck` — passed.
- Worker dry-run — passed.
- Worker deployed — version `09fa1922-0755-43fb-a0e0-942113ffa9db`.
- Worker `/health` — 200.
- Live Workers AI chat round trip — 200 with grounded Fiixx answer.
- CORS preflight from `http://127.0.0.1:5173` — 204 with correct origin header.
- GitHub Actions CI — passing on both commits.
- GitHub Pages deploy — passing on both commits.
- Production browser test at `https://aeventures.github.io/bruce-ai/` — page loaded, canvas rendered, real AI answer completed, zero console errors, zero failed requests.
- Mobile viewport 390×844 — no horizontal overflow; send control measured 44×44 px.
- `assets/og.png` — live 200, `image/png`, 1200×630.
- `assets/bruce-portrait.webp` — live 200, `image/webp`, 94,650 bytes.

## Source boundaries

- Both Claude artifact URLs supplied by Michael returned only Claude's generic user-generated-content page to the fetcher; their content was not accessible. The twin therefore does not rely on them.
- LinkedIn blocked direct fetching, but public search metadata supplied positioning and experience summaries.
- Bruce's personal site appeared expired/parked during this session; useful biographical material came from public search snippets, Fiixx properties, IMDb public bio snippets, and the Boca Raton Tribune article.
- Images came from public Fiixx-controlled web properties. See `public/assets/IMAGE_SOURCES.md`.

## Open items / cautions

- Confirm Bruce or Fiixx has approved use of his likeness and the AI-representation framing before broad public promotion.
- Browser speech synthesis is not Bruce's real voice. A true voice clone requires Bruce's explicit consent and a voice-cloning workflow.
- No private contact channel, CRM, lead capture, calendar, or commitment workflow is connected.
- Rate limiting is per Worker isolate, not a globally consistent D1/KV-backed limit. Adequate for initial public demo, not a high-traffic abuse guarantee.
- The worker does not store chat content.
