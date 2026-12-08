# Gaps — batch 4c

- ApplicationStatusCell / ProgressRing: in prototype v1.0.0 the ring arc is invisible inside a button (the global `svg[data-ic]>*{transform-box:view-box;transform-origin:50% 50%}` rule, applied after the app tags the svg `data-ic="gen"`, moves the arc that has `transform="rotate(-90 15 15)"`). Storybook draws the arc as designed, so ApplicationStatusCell compares at 3–9 % (arc pixels only). Prototype bug, not copied.
- ScreeningInterviewCard: "date only" state (date without appointment) is unreachable in the prototype (`siSeed` always creates the appointment when a date exists), so there is no story for it.
- PlacementCell: Unassigned and Rejected keep the chevron and do nothing (as in the prototype). The "Assign placements" dialog (`plAssignDlg`) is not part of this batch.
- NotesCountFilter: only the Number-of-notes section and the date presets of `colDatePop`; the other column filter popovers belong to DataTable.
- StatusCell `editable` uses the grey lead-status tag; other editable status palettes (follow-up status, task status) are EditableField options, not separate cells.
- Cell hover chevrons / tooltips are driven by the shared CSS and `Tooltip`; the table `body.tnew` class is added by `CellFrame` (story helper). DataTable must set it on the page.
- Icon `v:x` does not exist in the registry (prototype `ic('x')` falls back to `p:x`); `FileDropzone` uses `v:x` and draws nothing (not in this batch).
