# Build guide — how every component in this project is made

Source of truth: the approved prototype **v1.0.0** (artifact 1796581492-970b, repo `profsaid/ticlick-programs`, tag `v1.0.0`, commit 68fa731).
A copy is in `scripts/ref/proto-src.html`. Rules from Saeed: every element is a component; do not invent anything that is not in the prototype; English UI, LTR, light mode only.

## 1. Find the source
- Grep `scripts/ref/proto-src.html` for the function / class named in the inventory (`docs/INVENTORY.md`). Most prototype components are functions that **return an HTML string**; their CSS is in `src/styles/prototype.css` (same rules as the prototype, colours tokenised).
- Read how it is called in the prototype (arguments, states, sample data) — stories reproduce those calls.

## 2. Write the component — markup parity
- `src/components/<level>/<Name>/<Name>.tsx` + `<Name>.stories.tsx` + `index.ts` (`export * from './<Name>'`).
- The JSX must output **the same elements, classes and attributes** as the prototype HTML for the same input. Keep the prototype's custom classes (`btn`, `fc`, `tbl`, `pv-*` …) and Tailwind classes as they are.
- **No hex colours anywhere** (class names, inline styles, SVG). Use: Tailwind palette classes (`bg-primary-50`, `text-grey-800` …), `var(--c-<palette>)`, or `var(--raw-<hex>)` for the values listed in `src/styles/tokens.css` under "No design-system token yet". Arbitrary Tailwind hex like `bg-[#F7F5FB]` becomes `bg-primary-50`; one with no palette match becomes `bg-[var(--raw-xxxxxx)]`.
- Icons: always `<Icon name=…/>` from `@/components/atoms/Icon`. Mapping: `ic('x')` / `mi('x')` → `v:x` · `vx('x')` → `vx:x` · `tci('x')` → `tc:x` · `tci('x',s,c,true)` → `tcb:x` · `fgi('x')` → `fg:x` · `fcIcon('x')` → `ft:x` · `icOld('x')` → `p:x`. Aliases of `ALIAS` / `MIMAP` work as `v:<alias>`.
- Typed props (TypeScript, no `any`), JSDoc on every prop. Controlled where the prototype component has state (`open`, `value`, `onChange` …) plus an uncontrolled default when that is how the prototype behaves. Forward `className` and the rest of native props where it makes sense.
- Reuse components that already exist in this project instead of copying markup (Button inside Modal, Tag inside cells …).
- No data fetching and no business logic. Sample data lives in the stories and comes from the prototype's own sample data.
- Accessibility as in the prototype (labels, roles, `aria-*`), never less.

## 3. Stories
- `title: '<Level>/<Name>'` (Atoms, Molecules, Organisms, Templates, Study Abroad). Autodocs is on for every story file.
- **One story per variant and per state** listed in the inventory row (default, hover-like states through props when they are class-driven, focus, disabled, error, empty, loading …). Name stories after the prototype wording.
- Controls for every prop (`argTypes` with `select` for unions).

## 4. Check against the prototype
- `npx storybook build -o storybook-static-<batch> --quiet` then for each story:
  `python3 -I scripts/compare.py --static storybook-static-<batch> --story <story-id> --proto "<JS expression in the prototype that returns the same HTML>" --out out/compare/<batch>/<name>`
  (`--setup` / `--proto-sel` to screenshot a live element of the prototype page instead, e.g. after opening a menu.)
- Target: **same size and mismatch ≤ 2 %**. Look at the `-side.png` of anything above that and fix it, or explain why (e.g. sample text differs).
- Record every story in `docs/compare/<batch>.md`: story id · prototype expression · mismatch % · note.

## 5. Done for a component
`npx tsc -p . --noEmit` clean · story file builds · compare recorded · anything missing or unclear in `docs/GAPS.md` (one line each, with the component name) — never filled with an invented design.
