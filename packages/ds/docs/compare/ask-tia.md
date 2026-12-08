# Ask Tia compare (prototype v1.2.0)

Reference: `build.html` (prototype v1.2.0). App: `npm run preview -w @ticlick/crm`. Playwright, chromium (SwiftShader WebGL), viewports 1512 x 982 and 1285 x 728. Flow script is not committed.

| Flow | Result |
|---|---|
| Closed, status bar button (default, pressed, green dot) | Match |
| Open (Ctrl/Cmd+J, button), Esc closes | Match |
| Empty state with 3D Tia, typed greeting, chips | Match |
| Summary, qualified, overdue answers (steps, stat grid, mini table, based-on, chips, copy) | Match (counts differ: fixtures hold 25 leads, prototype 1385) |
| "/" command menu and filtering, no-match | Match |
| Add Lead form, errors, duplicate check, confirm card, changed-field highlight | Match |
| Saving, Done row with Undo, Undone row | Match (after `data-tundo` fix) |
| History, Knowledge Base, New Knowledge Base (error) | Match |
| Resize min 340, double-click reset 396, Esc | Match |
| Table toolbar at 1285 x 728, Tia open | Match: `data-cmp="1"`, height 61, one line |
| Table toolbar Tia closed | Match: full toolbar |

Expected differences: counts and "new since yesterday" (fixture dates are absolute), new lead code, pager and tab icons and bell badge (Production page differed from the prototype before this change).
JS errors in the app: none. The reference page logs one external-font network error.
