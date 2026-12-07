# Compare — batch 4c (M-63 … M-67, M-70, M-72 … M-76, table cells)

Re-run: `python3 -I scripts/recompare.py docs/compare/batch-4c.json --static <build>`.

142 compares. 130 of 140 within 2 % and same size at the last full run; the app-status menu was fixed after (0.75 %), NotesCountFilter added (0.05 %). Exceptions:

- ApplicationStatusCell (7 stories, 2.6–8.9 %): prototype v1.0.0 hides the ring arc (CSS bug); story draws it. See gaps.
- Cells actions-preview-upload: Upload button cannot be forced in the prototype page; rest identical to preview-delete.
- AssigneeDropdown menu-open: 1 px height offset.

Cells are compared inside a `.tbl` td (with body.tnew); popovers via the prototype's own functions (`datePop`, `plPop`, `colDatePop`, `fcOpen`, `openMenu`).

| story | note |
|---|---|
| molecules-applicationstatuscell--in-progress | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--under-review | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--return | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--submit-to-partner | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--pending-approval | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--approve | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-applicationstatuscell--withdraw | prototype v1.0.0 hides the ring arc (svg[data-ic]>* transform-box rule vs rotate attribute); story draws it as designed. Only arc pixels differ. |
| molecules-programdatescell--popover-open | aria-expanded only; looks like Pending |
| molecules-placementcell--waiting-approval-open | aria-expanded only; looks like Waiting approval |
| organisms-datatable-cells--notes-follow-up-upcoming | date in tooltip only |
| organisms-datatable-cells--notes-follow-up-today | blue dot; "today" wording is in the tooltip only |
| organisms-datatable-cells--actions-preview-delete | actPax reads rb() (route) to decide the Upload button; compared with the non-document route |
| organisms-datatable-cells--actions-preview-upload | prototype stub of rb() does not take effect (const); the Upload button exists only in the story. Rest of the row identical (see preview-delete). |
| molecules-programtags--more-menu-open | menu of the 3 hidden programs |
| molecules-assigneedropdown--menu-open | 1 px vertical offset only (322 vs 321); looks identical. |
