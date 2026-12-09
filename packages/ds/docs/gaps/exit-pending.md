# Exit — pending withdrawal requests (9 Dec 2026)

Ported from prototype source `ea3f358` / `cea8048` (Saeed 9 Dec 19:44 "نفذ واعتمد").

Built:
- `TrackerStatusTabs` — `pending` prop: red count on the Exited tab (white on the selected red tab).
- `TrackerExitedSwitch` — "Exited n · Pending n" segmented control; `TableToolbar` gets a `leading` slot for it (Exited tab only).
- `NotificationsPanel` — Withdrawals tab = requests of students assigned to me ("From the Student Portal · assigned to you"), then "Show all withdrawals n" (`allWithdrawals`, `onShowAllWithdrawals`); empty text "No withdrawal requests for students assigned to you" keeps the link.
- App: CE Tracker Exited › Pending view (`ce-tracker__<program>.json` view `Pending`, tab `q` = pending count); route `#tracker/pending`.
- Sample data re-extracted from the prototype: the 3 requests with no assignee are assigned to `Mohamed Saeed` (the prototype's `ME`) in WT USA, Volunteer in Spain, Summer Work & Travel (tracker, kanban, placements, documents, profiles).

Not done (same as the rest of the app, R6 — interactions not wired):
- The bell panel is not opened from the status bar in the app, so "Show all withdrawals" has no caller yet; `#tracker/pending` opens on the current program, not on the first request's program.
- Accept / Reject in the row status menu: the table's actions cell does not receive the row's request, so the request card does not show in the table menu.
