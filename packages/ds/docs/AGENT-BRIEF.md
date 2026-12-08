# Brief for every build batch

You build React components for this Storybook project so that each one reproduces the approved Ticlick prototype **v1.0.0** exactly. Work only in this folder, on disk. Other agents may work in parallel on other folders — never touch their files.

## Read first
1. `docs/BUILD-GUIDE.md` — the rules (authoritative).
2. `docs/INVENTORY.md` — your components, their prototype sources and the stories expected.
3. `src/index.ts` — components that already exist. **Reuse them** (Icon, Button, IconButton, Checkbox, Radio, Switch, TextInput, Textarea, SelectButton, SearchInput, Avatar, Tag, RankTag, CountBadge, MoreChip, Tooltip, InfoTip, Skeleton, ProgressRing, StatusDot …). Read their props before writing markup by hand. If one of them cannot express what you need, do not change it — note it in your gaps file.

## Project facts
- Prototype source: `scripts/ref/proto-src.html` (2.8 MB; main CRM = plain JS functions returning HTML strings; grep, read only what you need). Its CSS = `src/styles/prototype.css` (colours tokenised).
- Colours: palette classes / `var(--c-…)`; values with no token are `var(--raw-<hex>)` (all hex in the prototype's CSS and JS strings exist in `src/styles/tokens.css`). Never write hex. If a raw token you need is missing, list it in your gaps file.
- Icons: `<Icon name=…/>`, mapping in the guide (`vx:` icons draw correctly; `v:<name>` falls back to `p:<name>` like the prototype's `ic()`, so `v:x` works). `strokeWidth` prop available.
- Story layout default is `padded`. When the prototype element's width comes from its container, give the story the same container width as the prototype expression uses (e.g. a `div` with `style={{ width: 320 }}`) so the compare is like for like.

## Visual check
- Build: `npx storybook build -o storybook-static-<batch> --quiet` (your own folder; delete it at the end).
- One story: `python3 -I scripts/compare.py --static storybook-static-<batch> --story <id> --proto "<JS expression>" --out out/compare/<batch>/<name>`. Exact story ids are in `storybook-static-<batch>/index.json`.
  - `--proto` is evaluated in the offline prototype page and must return an HTML string: a prototype function call, or a template literal with the prototype's own markup.
  - Overlays / states that the prototype opens with its own functions (menus, popovers, modals, drawers, toasts): use `--setup "<js that opens it, e.g. openMenu(…) or a click>"` together with `--proto-sel "<css selector of the opened element>"`.
- Target: same size and mismatch ≤ 2 %. Open `-side.png` (you can view images) for anything above and fix it, or explain.
- Record every compare in **`docs/compare/<batch>.json`** (the lead re-runs it with `scripts/recompare.py`): a JSON array, one object per story —
  `{"story": "<id>", "proto": "<JS expression>", "setup": "<js or omit>", "protoSel": "<css or omit>", "storySel": "<css or omit>", "wait": <ms after setup, omit = 600; page switches need 1800>, "width": <viewport, omit = 1512>, "mismatch": 0.0, "note": "<why, if above 2 % or not comparable>"}`.
  Write `proto` as a complete JS expression (template literals included). Also write a short `docs/compare/<batch>.md` summary for humans.

## Do not edit
`src/index.ts` (the lead regenerates it), `src/styles/*`, `.storybook/*`, `scripts/*`, `docs/INVENTORY.md`, `docs/BUILD-GUIDE.md`, `docs/AGENT-BRIEF.md`, components outside your list.

## Done
**Before reporting, run `python3 -I scripts/recompare.py docs/compare/<batch>.json --static storybook-static-<batch>` and paste its last line in your report.** The lead re-runs exactly that; numbers that only your own scripts can produce don't count.

`npx tsc -p . --noEmit` clean for your files · every story compared and recorded · gaps in `docs/gaps/<batch>.md` (one line each; never fill a gap with an invented design). Reply with: components built, stories count, compare summary (≤ 2 % count, the others with reason), gaps, and judgment calls you made. Short and factual.
