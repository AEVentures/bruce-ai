# Bruce AI

A public digital-twin experience for Bruce “Busta” Soscia Sr., built from public materials about his film career, relationship-building work, and The Fiixx Foundation.

Live site: https://aeventures.github.io/bruce-ai/

## What this is

- Interactive photographic portrait animated locally in the browser.
- Text conversation backed by a Cloudflare Workers AI endpoint.
- Browser speech input where supported.
- Browser speech synthesis for audible responses; it is not Bruce’s cloned voice.
- Offline verified-knowledge fallback if the AI endpoint is unavailable.
- Clear AI-representation disclosure. The twin is not Bruce and cannot make commitments for him.

## Architecture

- `src/` — Vite + React + TypeScript frontend deployed to GitHub Pages.
- `worker/` — Cloudflare Worker using a Workers AI binding; no API keys are exposed to the browser.
- `public/assets/og.png` — 1200×630 social thumbnail rendered from `public/og-preview.html`.

## Local verification

```bash
pnpm install
pnpm build
pnpm test
pnpm worker:typecheck
pnpm dev
```

## Deployment

GitHub Pages deploys from `.github/workflows/deploy.yml` on pushes to `main`.

The backend Worker is deployed separately:

```bash
pnpm worker:deploy
```

Worker route used by the frontend:

```text
https://bruce-ai.mccastellano.workers.dev/api/chat
```

## Integrity boundaries

This experience uses only public/published source positioning. It must not be represented as Bruce himself, a private communication channel, or a system authorized to make commitments, endorsements, introductions, financial arrangements, or statements outside the public record.
