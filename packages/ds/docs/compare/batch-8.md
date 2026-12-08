# Compare — batch 8 (shell, panels, kanban, wizard, builders)
Rows in `batch-8.json` (re-run with `scripts/recompare.py`). 18 of 26 rows within 2 %. Wizard bodies are compared with the prototype's scroller unclipped (side menu / status bar hidden, overflow released in `setup`).
- NotificationsPanel (3 rows): content identical, live panel is 1 px taller (fractional top under the bell).
- ProgramInfoForm / StagesBuilder / ApplicationBuilder: heights equal; width differs 6-12 px (scrollbar in the live scroller); mismatch 1.4-2 %.
- WizardFrame: live frame grows with the Stages body; story body is a placeholder.
- CoreApplicationIntro: 0.18 %, 29 px shorter because the prototype-only sample-data link is not built.
