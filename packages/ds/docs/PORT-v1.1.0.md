# Port to prototype v1.1.0 (+ 8 Dec 16:09) — done 8 Dec

Saeed, 8 Dec 16:51: Production must match the last approved prototype; after that every new feature is built in Production first.

## Source
- Target = prototype source **4cb1a0c** (`profsaid/ticlick-programs` branch `proto-2026-12-02`; deployed as `main` 60177e4). Now in `scripts/ref/proto-src.html`; offline copy rebuilt.
- This library was built from source **664f525**. What changed between the two — read it, it is the spec:
  `git -C /home/claude/profsaid/ticlick-programs diff 664f525 4cb1a0c -- prototype/index.html`
  (6 commits: Exit feature db82fca · tracker tabs + cycling bell + side profile header c4be997 · notes 1–11 24c4c2b · centred dialog icon b814046 · re-lock 175de59 · profile application status dropdown 4cb1a0c).
- Most new code sits between `function exitR` and the third `<style id="exit-css3">` block (≈ characters 2 820 000 – 2 870 000 of the file). Its CSS (`#exit-css`, `#exit-css2`, `#exit-css3`) is now in `src/styles/prototype.css`.
- Feature summary (decided by Saeed; do not add to it): status per program = **Active / Completed / Exited**; exit reasons Canceled (Rejected by the placement / partner / agency) · Withdrawn (Student asked to withdraw / Stopped responding / Didn't pay) · Visa refused · Other (typed) + optional note. Completed and Exited records can be archived; Exited can be deleted. Move back to active = undo a status set by mistake. Withdrawal requests come from the Student Portal (Accept → Exit · Withdrawn, Reject). Application statuses: 6 (Withdraw and Archive removed).

## Frozen components
The Table system and the Side Profile were changed **and re-locked at v1.1.0 with Saeed's approval** (15:22). Port the v1.1.0 changes into `organisms/DataTable*`, `TableToolbar`, `FilterPanel`, `SideProfile` exactly as the diff shows — nothing else in them.

## Rules
`docs/BUILD-GUIDE.md` and `docs/AGENT-BRIEF.md` apply (markup parity, no hex, `<Icon>`, typed props with JSDoc, stories per state, compare ≤ 2 %, records in `docs/compare/<batch>.json`, gaps in `docs/gaps/<batch>.md`). Sounds (Web Audio) and animations: port them as the prototype does, respect `prefers-reduced-motion` the same way.

The compare script keeps the cycling bell on its first phase (bell + purple badge) — stories of the status bar show that phase by default.

## Batches
| Batch | Owner | Scope |
|---|---|---|
| 12a | agent | status building blocks: status tag + menu, confirm dialogs with animated icon + sound, exit dialog, status toasts, withdrawal request card |
| 12b | agent | CE Tracker status tabs, table status column + row menus by status, filter change, Kanban change, notifications panel tabs (Notifications / Tasks / Withdrawals), cycling bell in the status bar |
| 12c | agent | side profile header, participant profile (live tab order + overflow arrows, Next Follow Up card, profile menu, status tag), Application tab header with status dropdown, 6 application statuses |
| 12d | lead | page stories + app pages, sample data, re-run of every compare against v1.1.0 |
