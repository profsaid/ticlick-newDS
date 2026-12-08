# Compare - batch 12a (participant status building blocks)

Source: prototype 4cb1a0c (`scripts/ref/proto-src.html`), offline copy. Records: `docs/compare/batch-12a.json` (47 stories, all within 2 % and same size; worst 0.52 %).

| Story group | Mismatch | Prototype call |
|---|---|---|
| participantstatustag (9 stories) | 0.00 % | `pstTag(r)`; in-profile-drawer wraps it in a static `.pv-drawer` |
| withdrawalrequestcard (2) | ~0.5 % | `.pst-req` element of `pstPop(anchor, r)` |
| participantstatusmenu (12) | 0.08 - 0.19 % | `pstPop(anchor, r, {table,right,extra})`, element `.pst-pop`: Active, with request, Completed, Exited, Exited Other, archived, six table variants, extra rows |
| statustoast (7) | 0.3 - 0.4 % | `bigToast(msg, undo, {ms:600000, sub, ...PST_TOAST[kind]})`, element `.tst-b`, pinned to `top:100px` |
| statusconfirmdialog (5) | 0.00 - 0.06 % | `pstDo('complete' / 'back' / 'del', r)`, element `#layer .modal`, waited 1.5 s so the icon has finished drawing; story uses `still` |
| exitdialog (12) | 0.00 - 0.01 % | `pstExit(r)` / `pstDo('wAccept')` plus clicks on `[data-act=exR]`, `[data-act=exS]`, typing into `[data-exo]` / `[data-exn]`, and the Mark as exit button for the three errors |

Not compared (stateful, not a still frame): the `Animated` stories (StatusConfirmDialog, ExitDialog, StatusToast `AnimatedIcon`), keyboard and focus behaviour.
