# AGENTS.md

## Project Overview

`awesome-ashare` is a public, self-contained **Astro 7 + Tailwind CSS v4** static site and curated Awesome directory for China A-share and quantitative finance open-source projects (`https://github.com/bigalpha-app/awesome-ashare`).

## Hard Constraints

- **Public repository**: Never commit secrets, tokens, internal hostnames, or private repository references.
- **Self-contained toolchain**: Do not reference parent-directory configs (`../tsconfig*.json`, `../biome.json`). All config files live inside this repo so standalone clones and CI builds succeed out of the box.
- **Dual-base portability**: Every internal link and asset URL MUST go through `withBase()` in `src/lib/url.ts`. Never hardcode `/awesome-ashare/` in components or pages.
  - Default GitHub Pages build: `SITE_URL=https://bigalpha-app.github.io SITE_BASE=/awesome-ashare npm run build`
  - Custom sub-path build (e.g. `www.bigalpha.app/awesome`): `SITE_URL=https://www.bigalpha.app SITE_BASE=/awesome npm run build`

## Data Architecture

- `data/categories.json` — Canonical 10 top-level categories and subcategory order.
- `data/overrides.json` — Curated human editorial metadata (`category`, `subcategory`, `market`, `summary`, `tags`, `featured`, optional `note`).
- `data/excluded.json` — Transparent list of excluded non-quant repos.
- `data/projects.json` — Compiled dataset consumed by Astro SSG and `scripts/generate-readme.mjs`.
- `data/papers.json` — Curated AI quant & statistical-rigor research papers with optional bi-directional `codeRepo` links into `data/projects.json`.
- `data/tdx-lineage.json` & `data/platform-taxonomy.json` — Structured data for the Ecosystem Guide diagrams and matrices.
- `docs/discovery-guide.md` — GitHub search & curation playbook (root-cause lessons, multi-track search queries, and SOP for adding new repos).

## Common Commands

```bash
npm run dev          # Dev server on :13008
npm run typecheck    # tsc --noEmit
npm run lint         # biome check src scripts
npm run build        # Static SSG build to dist/
npm run sync:stars   # Refresh GitHub metadata from Stars List into data/projects.json
npm run gen:readme   # Regenerate README.md from data/*.json
```
