# batch-11a: compare records of the atoms (1a + 1b)

All 182 atom stories now have exactly one row (94 in batch-1a.json, 88 in batch-1b.json). Both recompare runs: 94/94 and 88/88 within 2 % and same size.

## Rows completed
- ~30 rows with `"proto": null` now have a prototype side: template literals copied from `proto-src.html`, or `setup` + `protoSel` for states (focus, indeterminate, open tooltips, the native select).
- Added rows for Icon (7 stories) and TooltipProvider (3 stories); removed the duplicate `atoms-tag--status` row.
- ProgressBar rows used `bar()`, which is local to a function (ReferenceError); replaced with its markup. Also `GLOBE` (local) replaced with its markup.

## Capture fixes (row only)
- Tag status palette: prototype wrapped in a 1480 px container (the story root width).
- Progress bar rows: `storySel` on the inner 420 px column.
- Avatar assignee-empty: `storySel` `#storybook-root` (bare text node).
- Tooltip / TooltipProvider bubbles: prototype hover simulated over a white backdrop (`pointer-events:none`), same trigger position as the story.
- Drag handle: wrapper padding-left 4 px (button has -ml-1) and zoom 1.0001 (removes a 0.1 px svg raster shift of the prototype page).
- Spinner and notifications skeleton: animations frozen on the prototype side at the story's capture phase / below the crop threshold.
- Floating label select: the prototype rewrites native selects into `.ds-sel` buttons at runtime; setup adds `.ds-hidden` so the `.fl>select` rule is measured.

## Component fixes
- ProgressRing: root `.app-ring` is now `inline-block` (standalone it was an inline span, so the number spread across the whole line; inside the prototype's flex cells nothing changes).
- Tooltip: bubble is placed again after `document.fonts.ready` (first measure ran before the web font, giving a 0.5 px offset).

Spinner and notifications skeleton vary by 1-2 % between runs because they animate.
