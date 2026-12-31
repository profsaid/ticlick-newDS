# Ticlick Design System — ticlick-ds.saeed.design

Live documentation of the real React components of the two products.

| Page | Components come from |
|---|---|
| https://ticlick-ds.saeed.design | branch `staging` (`packages/ds`) — the approved system |
| https://ticlick-ds.saeed.design/portal | branch `student-portal` (`src`) |

This branch (`ds-docs`) has its own history: it holds only the documentation site. Do not merge it into `main` or `staging`.

## How it stays up to date
Cloudflare Pages project `ticlick-ds` builds this branch. `npm run build` clones the two branches as they are at that moment, so nothing about a component is copied here.
The projects `ticlick-stage` and `ticlick-portal` call this project's deploy hook at the end of their own successful build (variable `DS_HOOK`), so a published change shows here a few minutes later.
If a build fails, the previous version stays online.

## Files
| Path | What |
|---|---|
| `shell/` | the pages (menu, tabs, props panel) |
| `frames/system`, `frames/portal` | small entries that render the real components, and the whole product with one component outlined |
| `frames/portal/stories.tsx` | the portal's examples. The portal has no story files, so a **new** portal component is listed on its own, and gets a playground when an example is added here |
| `scripts/manifest.mjs` | reads names, props, notes and examples from the code |
| `scripts/scan.mjs` | records which page shows which component (`data/where-*.json`). Optional: run it after big page changes |

System components need nothing here: a new folder with a `.stories.tsx` file in `packages/ds` appears by itself.

Local: `npm install`, `npm run build` (`KEEP=1` reuses the cloned branches, `ONLY=shell` builds one part), then serve `dist/`.
