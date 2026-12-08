# Gaps — batch 1a (atoms A-02 … A-18)

- BLOCKER (project, not a component): `src/styles/index.css` puts `@import './prototype.css'` after `@tailwind base/components`; Vite/postcss-import drops it, so the Storybook build contains no prototype CSS and all `.btn`, `.inp`, `.fl`, `.ck`, `.toggle`, `.sel-btn` … stories render unstyled. Fix: move the `@import` lines above the `@tailwind` lines (or inline prototype.css).
- Logo: the real logo asset is not in the prototype (comment "GAP: wordmark redrawn as SVG"); the component reproduces that SVG redraw.
- Logo: prototype SVG uses hex fills (`#fff`, `#FD8100`); replaced by `fill-white` / `stroke-secondary-1000` (same values via tokens).
- Button: prototype has CSS for `.btn-s2` (tint) but no markup uses it, so it is not exposed. `btn-primary`, `btn-dark`, `btn-light`, `btn-ghost`, `btn-tint`, `btn-text`, `btn-orange` … appear only in the embedded Student Portal app's own stylesheet, not in the CRM; not included.
- Button: padding is part of `size` (32 → `px-3 !text-xs`, 36 → `px-4 !text-sm`, 40/44 → `px-4`, 48 → `px-5`). The prototype also uses `px-3` / `px-5` / `px-6` on other heights; pass them with `className` (no class merging, so both classes are emitted and CSS order decides).
- Button hover / focus-visible: CSS-driven; there are no stories forcing the state (no pseudo-state addon in the project).
- Radio: the inventory names "userPop radio, upload dialog privacy"; the privacy control in the prototype is the `.seg2` segmented control (`role="radio"` buttons), not a radio circle, so it belongs to a Segmented control component, not A-09. Radio covers the three real circle radios (native input, userPop filled circle, 16px pick button).
- FloatingLabelField `select`: CSS rule `.fl>select` exists but no prototype markup renders a native `<select>` in `.fl` (all use `.fl-box`); story is built from the CSS only.
- SelectButton `open`: prototype sets `aria-expanded` from JS when its menu opens; here it is a prop.
- IconButton: `ic('x'…)` is not in the icon registry as `v:x`; the clear button uses `p:x` (old icon set), as the prototype's `icOld` fallback does.
- NumberStepper: prototype `.fc-step` clamps to min/max on press (no disabled state); same here. It is only the two stacked buttons; the input next to it is the cell editor (not part of A-16).
- DateTimeInput: the inventory says "date / time in the appointment drawer, follow-up picker"; the follow-up picker's dropdown date input (`h-9 rounded-lg … bg-[#FAF9FC]`) is a different style and is not covered (needs a decision: second variant or part of the menu molecule).
- Textarea: prototype also has `.inp !h-20 !py-2 resize-none` textareas (reason fields); expressible as `variant="note"` + className but not separately a story.
- Switch: `cp-sw` (chat panel) and `seg2` toggles are other components; not in this batch.
- Spinner: inventory has only "default"; larger spinner sizes are not in the prototype.
