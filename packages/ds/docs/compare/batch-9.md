# Batch 9 compare

Whole page (`body` vs `#storybook-root`), viewport 1512 x 982, live prototype v1.0.0. KPI pages waited 5500 ms for the count-up.

- 57 compares, all same size; 55 within 2 %.
- Above 2 %: Study Abroad Schools applications 2.09 % (column-header and tab icons not drawn, pager totals), Lead profile 2.04 % (about 1 px offsets in the info row, name truncation).
- 1 to 2 %: Not Found 1.00 % (unexplained), Study Abroad Programs 1.46 % and Schools 1.64 % (pager totals).
- Pager "Showing 1-25 of N" and "Go to page" differ on list pages because fixtures hold 25 rows.
- Sidebar collapsed: Leads, ListPage template (0.35 %, 0.37 %).
- Not compared: `sa/finder`, `sa/catalog` (placeholders until batch 10); template stories other than ListPage (simplified bodies; the full pages are compared under Pages/).
