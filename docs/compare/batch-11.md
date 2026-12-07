# Compare - batch 11 (prototype update of 7 Dec 22:23)

Source: `prototype/index.html` of branch proto-2026-12-02 (commit 664f525), offline copy regenerated with `scripts/proto-offline.py`.
Records: `docs/compare/batch-11.json` (15 stories, all within 2 % and same size). Pages and tables touched by the update were re-run in batch-9, batch-4c, batch-5, batch-2b and batch-8.

| Story | Mismatch | Note |
|---|---|---|
| datetimetext--date-and-time / morning / date-only | 0.00 % | `dtView(d,t)`: date in `font-medium text-grey-1000`, `dt-time` span in grey |
| flightcell--filled-arrival / filled-return / empty | 0.00 % | `flCell(r,w)` inside a `.tbl` cell |
| flightcell--hover-card-open | 0.11 % | Card compared alone (`.pl-hover`). The proto card is pinned at `top:20.75px` in the setup only so the screenshot does not round to 131 px (the card is 130 px high on both sides). |
| flightdrawer--arrival-filled / return-empty / with-error | 0.83 % | `flDlg(r,w)`; the error story fills Flight Number and presses Confirm |
| sidemenu--all-participants-open | 0.73 % | `#all-participants`: the menu does not list All Participants, Applications stays lit |
| sub-page-dropdown--cultural-exchange-menu | 0.52 % | Switcher menu lists Tracker, Documents, Placements, Applications, All Participants |
| tabletoolbar--group-by-menu-tracker / placements | 0.09 % / 0.51 % | `grpMenu` of CE Tracker (None, Stage, Visa status, Assigned to, Placement, Partner, Sponsor) and CE Placements (None, Placement status, Sponsor, Assigned to, Visa status); the proto menu is moved to `left/top:100px` in the setup so its fractional position does not change the screenshot size |
| pages-cultural-exchange-all-participants--default | 0.54 % | `#all-participants` |
