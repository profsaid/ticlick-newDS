# Compare — batch 5 (Table system)

Generated from `docs/compare/batch-5.json`; re-run with `python3 -I scripts/recompare.py docs/compare/batch-5.json --static <build> -j 1` (21/24 within 2 %, same size; the 3 others are the pagers, data-only). Use `-j 1`: entries that share a story id write the same output files.

| Story | Selector / note | Mismatch |
|---|---|---|
| organisms-tabletoolbar--leads | '<div style="width:1480px">'+toolbar('leads',{addL | 0.00 % |
| organisms-tabletoolbar--list | '<div style="width:1480px">'+tbar('x',{add:'Create | 0.00 % |
| organisms-bulkactionbar--leads | bar drawn inline (static) in the story, fixed bottom-centre in the prototype | 1.09 % |
| organisms-savedviewsmenu--button-default | svBtn('leads') | 0.00 % |
| organisms-datatable--leads | leads table area | 0.11 % |
| organisms-datatable--leads | leads toolbar row | 0.00 % |
| organisms-datatable--leads | leads pager - DATA: prototype shows the server total and Go-to-page, story has the 25 fixture rows | 3.55 % |
| organisms-datatable--programs | programs table area | 0.02 % |
| organisms-datatable--programs | programs toolbar row | 0.00 % |
| organisms-datatable--programs | programs pager | 0.00 % |
| organisms-datatable--follow-ups | follow table area | 0.59 % |
| organisms-datatable--follow-ups | follow toolbar row | 0.00 % |
| organisms-datatable--follow-ups | follow pager - DATA: prototype shows the server total and Go-to-page, story has the 25 fixture rows | 3.24 % |
| organisms-datatable--ce-tracker | tracker table area | 0.11 % |
| organisms-datatable--ce-tracker | tracker toolbar row | 0.00 % |
| organisms-datatable--ce-tracker | tracker pager - DATA: prototype shows the server total and Go-to-page, story has the 25 fixture rows | 3.28 % |
| organisms-columnfilterpopover--choice-leads-assigned-to | popover opened in the prototype; top/left rounded to whole pixels | 0.02 % |
| organisms-columnfilterpopover--date-leads-created | popover opened in the prototype; top/left rounded to whole pixels | 0.02 % |
| organisms-columnfilterpopover--notes-leads-lead-notes | popover opened in the prototype; top/left rounded to whole pixels | 0.00 % |
| organisms-filterpanel--popover-leads | body > .pop2 | 0.00 % |
| organisms-savedviewsmenu--leads-no-saved-views | body > .pop2 | 0.61 % |
| organisms-columnsettingsdrawer--leads-at-page-height | 982 px stage | 0.01 % |
| organisms-customcolumndrawer--at-page-height | 982 px stage | 0.00 % |
| organisms-filterpanel--drawer-leads | 982 px stage | 0.00 % |
