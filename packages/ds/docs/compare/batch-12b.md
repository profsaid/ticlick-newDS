# Compare - batch 12b (v1.1.0: tracker tabs, table status column, row menus, kanban, notifications panel, bell)

Source: prototype 4cb1a0c, offline copy. Records in `docs/compare/batch-12b.json` (42), run with `scripts/recompare.py`.

| Group | Prototype call | Result |
|---|---|---|
| trackerstatustabs (6) | `.tabrow` of `#tracker` after setting `S.pst` / `S.ceStg` | 0.00 % |
| DataTable tracker views (9) | `#tracker` with sample statuses set by row id: `.tbl-wrap`, `.pst-pop` for the row / tag menus | 0.00 - 0.04 % |
| Cells: name pills, status cell, actions (17) | `paxName`, `pstTag`, `actPax`, `pstPop(..., {table,right})` | 0 - 0.45 %; one 3.95 % (menu half-pixel offset) |
| NotificationsPanel (7) | `ntfOpen` + tab click, panel top rounded to a whole pixel | within 2 % |
| StatusBar bell (4) | `BELL.i` / `bellPaint(false)`, `RM` override | 0.2 - 0.4 % |

Existing records updated for v1.1.0: batch-5 `ce-tracker` (setup resets statuses), batch-4c (name-participant withdrawal / canceled replaced; `actions-preview-delete` -> `actions-preview-more` + `more-open`), batch-8 (notifications `all` / `unread` replaced by the 12b stories, `loading` holds the skeleton, status bar / kanban notes), batch-4a (kanban card withdrawal / other status replaced by withdrawal-requested / completed / exited).
Not compared: `Interactive`, `BellCycling`, `BellSkipsEmptyPart`.
