# Batch 12c — side profile header, participant profile, Application header, 6 application statuses (v1.1.0)

Records: `batch-12c.json` (33 rows). Re-run: `python3 -I scripts/recompare.py docs/compare/batch-12c.json --static storybook-static-12c -j 2` -> 30/33.
Over 2 %, all explained: applicationtab--fields-with-head (SIZE 716 vs 720: Download Application button 48 px in the DS, same as organisms-applicationtab--fields, 7 Dec), profileheader--participant-application-tab (proto page capture clipped at the 982 px viewport; header/pipeline/info/tabs match, body compared above), profileheader--participant-notes-tasks-tab (4 px, same Flowbite note as notestaskstab).
Updated in other batches: batch-2b profile tab strip rows (proto side now builds the strip in the page and calls ptabsFix()), batch-4c (Withdraw / Archive rows removed), batch-6 (participant-withdrawal row removed; replaced by 12c rows).
Not compared: hover state of the hidden chevrons (compare.py has no hover on the story side), templates-profilepage--* (page frame), organisms-flightinfotab (existing batch-6 row, passes with the "Flights info" heading).
