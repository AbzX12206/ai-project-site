# QAZAI OPS — Applied AI & ML Integration Platform

A static, bilingual (**KZ** default / **RU**) engineering workbench for the AI/ML lifecycle: architecture, deployment topologies, metric calculation, ETL data-quality validation and Responsible-AI audit. Everything runs in the browser, with no server runtime and no environment variables.

## Stack
Vite · React 19 · TypeScript · Tailwind CSS 3 · lucide-react · self-hosted Inter / JetBrains Mono (`@fontsource-variable`, including the Cyrillic-ext glyphs Kazakh needs: Ә Ғ Қ Ң Ө Ұ Ү Һ І).

## Scripts
```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run preview   # serve the built dist/
```

## Deploy
- **Vercel:** import the repo; `vercel.json` sets the build command, `dist` output, SPA rewrite and cache headers.
- **Netlify:** `netlify.toml` and `public/_redirects` are included.

## Modules
| # | Section | What it does |
|---|---|---|
| 01 | Architecture & Modules | 4 layers × 3 module cards; a drawer shows the JSON I/O contract, tools, metrics, risk and mitigation |
| 02 | Deployment Topologies | Real-time API / Batch ETL + BI / Guardrailed RAG: animated node flow, per-node latency and controls, cost/latency profile |
| 03 | ML Workbench | Confusion-matrix calculator (Accuracy, Precision, Recall, F1, Specificity, MCC) with presets and imbalance diagnostics; AI task & architecture advisor with FastAPI request/response previews |
| 04 | ETL & Data Quality | Defective order dataset; dedup / ISO-date / impute+filter / KPI toggles update the table, KPIs and the equivalent SQL or pandas code |
| 05 | Responsible AI Audit | 8-point weighted checklist, readiness gauge, JSON / Markdown export and copy |

## Persistence & offline
`localStorage` keys `qazai.*` keep the language, active topology, audit progress, ETL toggles and matrix values. In production a small service worker (`public/sw.js`) caches the app shell and hashed assets, so the app works offline after the first load.

## Translations
All copy is stored as typed `{ kz, ru }` pairs (`src/i18n/ui.ts`, `src/data/*`), so the compiler rejects any string that is missing a language.
