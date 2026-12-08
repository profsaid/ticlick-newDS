# Port to prototype v1.2.0 — in progress (8 Dec)

Saeed, 8 Dec 22:05: "الجديد كله هيكون ع البرودكشن بس خلاص · انما القديم يبقي ١٠٠٪ من البرودكشن" — every new feature is built in Production only; everything already in the HTML prototype (v1.2.0) is brought into Production at 100%. Release rule (21:57): every change goes to `staging` first, `main` only on Saeed's "merge into production".

## Source
- Target = prototype source **04b858f** (`profsaid/ticlick-programs` branch `proto-2026-12-02`; deployed as `main` 0645f4f). In `scripts/ref/proto-src.html`; offline copy rebuilt.
- What changed since v1.1.0 (4cb1a0c) — read it, it is the spec:
  `git -C /home/claude/profsaid/ticlick-programs diff 4cb1a0c 04b858f -- prototype/index.html` (+652 lines, two parts):
  1. **Table toolbar never wraps** (`tbxFit` + `.tbx` CSS): when it runs out of room it compacts in steps — 1 search folds to its icon (opens on click or "/", stays open while it has text) · 2 Group by and Saved Views show only their icon · 3 Filter and the right-side buttons show only their icon. Icon-only buttons get a tooltip with their label. Selection bar unchanged. The Table was re-locked at v1.2.0 with Saeed's approval: port exactly this into `TableToolbar`, nothing else.
  2. **Ask Tia** (docked assistant), one module at the end of the file (`<!-- ASK TIA … -->`, `#tia` CSS + script). Opens from the status-bar "Ask Tia" button; docked column beside the page (396 px, resizable 340 px → what leaves 820 px for the page, double click resets, width saved); header 80 px; travelling light on the divider while busy; Knowledge Base list + New Knowledge Base form; history + search + New Chat; chips by context (general / lead / selected rows); composer (Tia light on focus, rotating hints, mic ↔ send morph, dictation + waveform, "/" commands, sounds); confirm cards + Undo for every write; stop; error + retry; voice on / off toggle (default off); "Hey Tia" mic toggle with screen-edge glow; proactive peek once a day; shortcut Ctrl / ⌘ J; reduced motion. It reads and changes the prototype's own data (leads, statuses, assignees, notes, follow-ups, filters, new lead, assign selected rows).

## Steps (each goes to `staging` and waits for Saeed)
| Step | Scope |
|---|---|
| 1 | Visual parity: every compare miss vs v1.2.0, page-by-page review, header icons (`colIco`), tab icons (`decorateTabs`), Program Finder + Catalog Setup pages |
| 2 | Table toolbar fit + Ask Tia |
| 3 | Full sample data (the prototype's records, not the first 25 rendered rows) + the prototype's logic: filters, group by, sort, paging, every edit wired to app state, global sounds (`SFX`) |

## Rules
`docs/BUILD-GUIDE.md` and `docs/AGENT-BRIEF.md` apply. Decided and not to be undone: colours mapped to the previous DS (`DS-COLOURS.md`), button heights 32 / 40 / 48 / 56 outside frozen parts, official PNG logo. Tia's 3D avatar may stay the image (batch-10 gap) until the engine is ported.

`compare.py` hides Tia's daily peek (`#tia-peek`) in prototype captures.
