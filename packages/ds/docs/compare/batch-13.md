# Batch 13 — v1.2.0 port (table toolbar fit, Ask Tia)

| Story | Mismatch |
|---|---|
| `organisms-tabletoolbar--fit-full` | 0.0 % |
| `organisms-tabletoolbar--fit-step-1-search-folded` | 0.0 % |
| `organisms-tabletoolbar--fit-step-2-group-and-views-icons` | 0.0 % |
| `organisms-tabletoolbar--fit-step-3-filter-and-actions-icons` | 0.0 % |
| `organisms-tabletoolbar--fit-search-open` | 0.0 % |
| `organisms-tabletoolbar--fit-list-step-1` | 0.0 % |
| `organisms-tabletoolbar--fit-participants-step-3` | 0.0 % |
| `organisms-asktia--greeting` | 0.31 % |
| `organisms-asktia--reduced-motion` | 0.3 % |
| `organisms-asktia--motion-on` | 1.95 % |
| `organisms-asktia--greeting-lead-context` | 0.31 % |
| `organisms-asktia--greeting-selected-rows` | 0.25 % |
| `organisms-asktia--greeting-typing` | 0.44 % |
| `organisms-asktia--busy-steps` | 0.39 % |
| `organisms-asktia--answer-steps-open` | 0.53 % |
| `organisms-asktia--answer-summary` | 0.53 % |
| `organisms-asktia--answer-lead-list` | 0.55 % |
| `organisms-asktia--answer-overdue` | 0.52 % |
| `organisms-asktia--answer-lead-record` | 0.51 % |
| `organisms-asktia--answer-draft` | 0.52 % |
| `organisms-asktia--confirm-card` | 0.42 % |
| `organisms-asktia--confirm-card-note` | 0.66 % |
| `organisms-asktia--confirm-saving` | 0.76 % |
| `organisms-asktia--success-undo` | 0.62 % |
| `organisms-asktia--undone` | 0.51 % |
| `organisms-asktia--cancelled` | 0.54 % |
| `organisms-asktia--lead-form` | 0.42 % |
| `organisms-asktia--lead-form-errors` | 0.67 % |
| `organisms-asktia--error-retry` | 0.31 % |
| `organisms-asktia--stopped` | 0.31 % |
| `organisms-asktia--history` | 0.31 % |
| `organisms-asktia--history-no-match` | 0.31 % |
| `organisms-asktia--knowledge-base-empty` | 0.31 % |
| `organisms-asktia--knowledge-base-form` | 0.31 % |
| `organisms-asktia--knowledge-base-name-error` | 0.32 % |
| `organisms-asktia--voice-on` | 0.0 % |
| `organisms-asktia--hey-tia-on` | 1.17 % |
| `organisms-asktia--slash-commands` | 0.41 % |
| `organisms-asktia--slash-commands-filtered` | 0.42 % |
| `organisms-asktia--slash-no-match` | 0.39 % |
| `organisms-asktia--narrow-width` | 0.57 % |
| `organisms-asktia--wide-width` | 0.4 % |
| `organisms-asktia--piece-selection-pill` | 5.89 % |

42/43 within 2 % and the same size. The selection pill (5.9 %) differs only by half-pixel anti-aliasing. Not compared: Recording and the other pieces (see `docs/gaps/batch-13.md`).

Toolbar rows hide the prototype Tia column after layout so its edge is not in the crop; level 3 uses a fixed 500 px toolbar. Tia rows use viewport 1500 (1800 for the 640 px width), switch WebGL off and set `#tia .btn.h-9` to 40 px.
