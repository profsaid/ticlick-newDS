# Gaps — batch 1b (atoms A-19 … A-35)

One line each. Nothing below was invented into the components.

## Project-level (not mine to change)
- **src/styles/index.css**: fixed by the lead during this batch (prototype.css was dropped from the build); all numbers below were re-run on the fixed build.
- **tokens.css**: 35 raw colours are referenced as `var(--raw-xxxxxx)` but not defined (they come from hex inside prototype JS strings: `LBL_SW`, `APP_HEX`, flag SVGs, ring track `EDE9F5`, label ink `1F1235`). Ready-to-paste lines: `docs/gaps/batch-1b-missing-raw-tokens.css`. Until added (checked 7 Dec after the index.css fix: still absent), label colours, flag SVGs and the ring track draw transparent.
- **Icon**: registry entries `vx:*` carry no `stroke`, so `<Icon name="vx:sms"/>` draws nothing (prototype `vx()` sets `stroke="currentColor"`). ChannelIcon works around it with `className="[stroke:currentColor]"`; other users of `vx:` icons will hit it.

## Per component
- **Avatar**: inventory says "group"; the prototype has no avatar-group markup (kanban card just places two avatars), so none built. `AV_PHOTO` holds only one photo (Ahmad Al-Mashaikh), copied as is.
- **Flag**: `.fc-code-flag` is the whole phone-code button (globe + chevron, part of the phone editor) — only its globe glyph is in Flag; the button belongs to a molecule. `flagSvg` data covers 8 countries only (DE UK NL FR IT IE ES HU).
- **Tag**: a few one-off colour combos exist once each in the prototype (`bg-primary-100 text-grey-700`, `bg-primary-50 text-grey-700`, `bg-green-50 text-green-700`, `text-green-800`, `hover:bg-secondary-200`) and are not exposed as tones; pass them through `className`. Pill sizes with odd mixes (`!h-7 !px-2`, `!h-9`, `!text-[10px]`, `!text-[13px]`) are also not presets. `.sk` (table skeleton row) is a table-row concern, left to the Table component. Admin-created labels use generated `.lbl-uN` CSS in the prototype; here `LabelTag swatch={i}` uses `LABEL_SWATCHES` (same 14 colours, same ink rule precomputed).
- **MoreChip**: the inventory says "with tooltip list"; the prototype `+n` chip has no tooltip of its own. `tip` is an optional `data-tip` passthrough, not prototype behaviour.
- **Tooltip**: the prototype's tooltip is one global singleton with document listeners that also *auto-detects* any icon-only button/link (from `aria-label` / `title`) and any truncated table cell. The React version is an explicit wrapper (child gets `data-tip`); the automatic detection is not replicated (it is page-level behaviour, not an atom). `.itip` (InfoTip) is a separate CSS-only mechanism in the prototype and kept separate.
- **StatusDot**: `.pl-dot` has no colour in the prototype CSS and no markup in the prototype uses it (only the rule exists); colour comes from `className`.
- **DragHandle**: the "dragging" look is cursor-only (`grab` → `grabbing` on `:active`); there is no other dragging style in the prototype. A `!cursor-grabbing text-primary-1000` story shows the pressed look as an approximation, labelled as such.
- **ChannelIcon**: the prototype has no coloured brand icon for SMS or Call (`fgi('SMS')` returns nothing) and no 12 px glyph for Facebook / Instagram / Email (`chIco` falls back to the SMS glyph).
- **ProgressBar**: `bar()` and `npBars` rows are inside page functions of the prototype; exported here as `ProgressBar`, `BarRow`, `StepBars` (`.kbc-bars`).
