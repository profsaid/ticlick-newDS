# `@ticlick/ds` — Ticlick design system (from prototype v1.0.0)

Part of the Ticlick monorepo — see the [root README](../../README.md) and [docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md). Run the commands below from this folder, or from the repo root with `-w @ticlick/ds`.

Every element of the approved Ticlick CRM prototype **v1.0.0** as a typed React component, documented in Storybook, and checked story by story against the prototype.

- Source: prototype **v1.1.0** + the 8 Dec profile application-status dropdown — repo `profsaid/ticlick-programs`, source `4cb1a0c` (`main` 60177e4), live at ticlick-programs0.saeed.design. A copy is in `scripts/ref/proto-src.html`. Built first from v1.0.0 (source 664f525); the v1.1.0 port is described in `docs/PORT-v1.1.0.md`. From 8 Dec new features are built in this repo first; the HTML prototype is frozen.
- **Frozen at v1.1.0:** the Table system (`organisms/DataTable`, `TableToolbar`, `BulkActionBar`, `FilterPanel`, `ColumnFilterPopover`, `SavedViewsMenu`, `ColumnSettingsDrawer`, `CustomColumnDrawer`, `DataTable/cells`) and the Side Profile (`organisms/SideProfile`). They copy the prototype exactly (v1.1.0 changes ported with his approval); changes need Saeed's approval and a new version. TableToolbar changed in the v1.2.0 Ask Tia work (one-line fit), as approved in the task.
- Decisions: React components written from scratch · one library (the embedded Study Abroad app's generic components are replaced by this library's; only its 31 domain components are added) · English, LTR, light mode only.

## Run

```bash
npm install                # at the repo root (workspaces)
npm run storybook          # http://localhost:6006
npm run build-storybook    # static site in storybook-static/
npm run build              # library build in dist/
```

## What is inside

| Folder | What |
|---|---|
| `src/components/atoms` · `molecules` · `organisms` · `templates` · `study-abroad` | the components, one folder each: `<Name>.tsx`, `<Name>.stories.tsx`, `index.ts` |
| `../../apps/crm/src/features/*/` | page stories (one per prototype route) now live with their feature in the CRM app; Storybook loads them from there with the same story ids |
| `../mocks/data/` | sample rows (`sample__*.json`) used by the DataTable stories |
| `src/foundations` | Colors, Typography, Spacing, Radii, Icons |
| `src/styles` | `tokens.css` (palette + `--raw-*` values that have no token yet), `prototype.css` (the prototype stylesheet, colours tokenised) — both generated, don't edit |
| `src/icons/registry.json` | 311 icons drawn by the prototype's own icon functions; use `<Icon name="v:add" />` |
| `docs/INVENTORY.md` | the component list (204 components, 11 batches) |
| `docs/BUILD-GUIDE.md` · `docs/AGENT-BRIEF.md` | how a component is made and checked |
| `docs/compare/` | every visual check: story, prototype expression, mismatch %, note |
| `docs/gaps/` | what is missing or unclear, per batch — never filled with invented design |
| `docs/COVERAGE.md` | totals and pass rate |

## Tokens

`--c-<palette>` = the prototype's Tailwind palette (primary, secondary, grey, status colours …). `--raw-<hex>` = a colour the prototype uses that has no design-system name yet (decision S4); they are listed on Foundations › Colors. No component contains a hex value.

## Checking a component against the prototype

```bash
python3 scripts/proto-offline.py scripts/ref/proto-src.html          # once: offline copy of the prototype
npx storybook build -o storybook-static --quiet
python3 -I scripts/compare.py --story atoms-button--primary \
  --proto "\`<button class=\"btn btn-p h-10 px-4\">\${ic('add',20)}Add Leads</button>\`" --out out/compare/button
python3 -I scripts/recompare.py docs/compare/batch-1a.json            # re-run a whole batch
./scripts/verify-all.sh                                               # everything + docs/COVERAGE.md
```

Pass = same size and ≤ 2 % of pixels different.
