# QazAI Ops — Applied AI & ML Integration Platform

A static, bilingual (**KZ** default / **RU**) engineering workbench for the AI/ML lifecycle: architecture, deployment topologies, metric calculation, ETL data-quality validation and Responsible-AI audit. Everything runs in the browser, with no server runtime and no environment variables.

## Stack
Vite · React 19 · TypeScript · react-router-dom 7 · Tailwind CSS 3 · lucide-react · self-hosted Inter / JetBrains Mono (`@fontsource-variable`, including the Cyrillic-ext glyphs Kazakh needs: Ә Ғ Қ Ң Ө Ұ Ү Һ І).

## Scripts
```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run preview   # serve the built dist/
```

## Routes
| Path | Page |
|---|---|
| `/` | Overview / command deck: value proposition, live session state (topology, audit readiness, ETL steps), workspace index, system flow |
| `/architecture` | 4 layers × 12 modules as a filterable roster (layer, full-text search, quick tags); slide-over inspector. Filters and the open module live in the URL (`?layer=l3&q=RAG&m=rag-assistant`) |
| `/topologies` | Topology selector + comparison table, animated node flow, node inspector, latency/cost profile, guidance, anti-pattern |
| `/workbench` | Confusion-matrix metrics with imbalance diagnostics; AI task & architecture advisor with FastAPI payloads |
| `/data-etl` | Cleaning toggles, live KPIs, pipeline log, full-width defective dataset, generated SQL / pandas |
| `/governance` | 8-point weighted audit, readiness gauge, metadata, JSON / Markdown / clipboard export |

Every sub-page has a breadcrumb and a "next step" + related-page footer. Unknown paths render a localized 404 page.

## Deploy
Deep links and reloads on any route are served `index.html` by:
- **Vercel:** `vercel.json` rewrite `/(.*) → /index.html` (static files take precedence).
- **Netlify:** `public/_redirects` and the `[[redirects]]` rule in `netlify.toml`.

## Persistence & offline
`localStorage` keys `qazai.*` keep the language, active topology, audit progress, ETL toggles and matrix values. In production a small service worker (`public/sw.js`) caches the app shell and hashed assets, so the app works offline after the first load.

## Translations
All copy is stored as typed `{ kz, ru }` pairs (`src/i18n/ui.ts`, `src/data/*`), so the compiler rejects any string that is missing a language.
