# Compare — batch 4b (M-46 … M-58, TooltipProvider)

109 stories compared with `scripts/recompare.py docs/compare/batch-4b.json` (re-runnable). 108 within 2 % and the same size; 1 above (animated waveform, see note).

How the prototype side is produced:
- DocumentStatusIcon, QuestionCard, PaymentPlan, RuleCard, ProposalCard, SortableListItem, AddRow, PaymentModeSegment: the prototype's own function (`docCell`, `qCard`, `planBlock`, `planSeg`, `ruleCard`, `propCard`, `sortableList`, `addRow`).
- DocumentInfoPopover: `docInfo(...)` opened by `--setup`, screenshot of `.pop2` (focus ring blurred).
- DocumentRow, SavedViewRow, ColumnRow, ChatMessage: template literal copied from `docsBlock` / `viewsPop` / `colSettings` / `chatDraw` using the prototype's own helpers (`docCell`, `docGlyph`, `SV_ICON`, `VI`, `ic`, `fgi`, `CI`, `mmss`, `fsz`).
- ChatComposer: the real `chatOpen` / `chatDraw` with `S.chat` set per state, screenshot of `.cp-send` (decorator width 539 = 540 panel minus its 1 px border).
- TooltipProvider: `--setup` creates an anchor in the prototype page (white page, same position as the story's) and dispatches `mouseover`; the story has a `play` function that does the same with `delay: 0`; both sides screenshot `.ttip`.

| story | mismatch % | note |
|---|---|---|
| molecules-documentstatusicon--approved | 0.00 |  |
| molecules-documentstatusicon--pending | 0.00 |  |
| molecules-documentstatusicon--rejected | 0.00 |  |
| molecules-documentstatusicon--notified | 0.00 |  |
| molecules-documentstatusicon--not-uploaded | 0.00 |  |
| molecules-documentinfopopover--approved | 0.13 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--pending | 0.13 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--rejected | 0.12 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--notified | 0.22 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--not-uploaded | 0.22 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--provided-visible | 0.10 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--provided-internal | 0.10 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentinfopopover--provided-empty | 0.16 | Prototype pop-up is focused (ring on first button) — setup blurs it; story pop-up is placed in the flow. |
| molecules-documentrow--required-approved | 0.00 |  |
| molecules-documentrow--required-pending | 0.00 |  |
| molecules-documentrow--required-rejected | 0.00 |  |
| molecules-documentrow--required-not-uploaded | 0.00 |  |
| molecules-documentrow--required-notified | 0.00 |  |
| molecules-documentrow--provided-visible | 0.00 |  |
| molecules-documentrow--provided-internal | 0.00 |  |
| molecules-documentrow--requested-not-uploaded | 0.00 |  |
| molecules-documentrow--requested-notified | 0.00 |  |
| molecules-documentrow--requested-uploaded | 0.00 |  |
| molecules-proposalcard--default | 1.47 | Only the "x" icon of "Not for me" differs (prototype draws `ic('x',16,col,2)` at stroke 2; `Icon` has no stroke-width prop, `p:x` is 1.5) plus anti-aliasing. |
| molecules-proposalcard--recommended-with-note | 1.05 | Only the "x" icon of "Not for me" differs (prototype draws `ic('x',16,col,2)` at stroke 2; `Icon` has no stroke-width prop, `p:x` is 1.5) plus anti-aliasing. |
| molecules-proposalcard--interested | 1.53 | Only the "x" icon of "Not for me" differs (prototype draws `ic('x',16,col,2)` at stroke 2; `Icon` has no stroke-width prop, `p:x` is 1.5) plus anti-aliasing. |
| molecules-proposalcard--not-for-me | 1.48 | Only the "x" icon of "Not for me" differs (prototype draws `ic('x',16,col,2)` at stroke 2; `Icon` has no stroke-width prop, `p:x` is 1.5) plus anti-aliasing. |
| molecules-proposalcard--applied | 0.04 |  |
| molecules-addrow--default | 0.00 |  |
| molecules-addrow--disabled | 0.00 |  |
| molecules-sortablelistitem--default | 0.00 |  |
| molecules-sortablelistitem--selected | 0.00 |  |
| molecules-sortablelistitem--dragging | 0.00 |  |
| molecules-sortablelistitem--with-core-tag | 0.00 |  |
| molecules-sortablelistitem--with-stage-tag | 0.00 |  |
| molecules-rulecard--payment | 0.00 |  |
| molecules-rulecard--true-false | 0.00 |  |
| molecules-rulecard--reminder | 0.00 |  |
| molecules-questioncard--collapsed | 0.00 |  |
| molecules-questioncard--all-types-collapsed | 0.00 |  |
| molecules-questioncard--collapsed-required | 0.00 |  |
| molecules-questioncard--untitled | 0.00 |  |
| molecules-questioncard--collapsed-with-answers | 0.00 |  |
| molecules-questioncard--collapsed-with-follow-ups | 0.00 |  |
| molecules-questioncard--selected | 0.00 |  |
| molecules-questioncard--selected-paragraph | 0.00 |  |
| molecules-questioncard--selected-choice | 0.00 |  |
| molecules-questioncard--selected-with-note | 0.00 |  |
| molecules-questioncard--fixed-collapsed | 0.00 |  |
| molecules-questioncard--fixed-selected | 0.00 |  |
| molecules-questioncard--follow-up-child | 0.00 |  |
| molecules-questioncard--core-collapsed | 0.00 |  |
| molecules-questioncard--core-selected | 0.00 |  |
| molecules-questioncard--core-hidden | 0.00 |  |
| molecules-paymentplan--installments | 0.05 |  |
| molecules-paymentplan--due-rules | 0.06 |  |
| molecules-paymentplan--percent | 0.05 |  |
| molecules-paymentplan--sum-does-not-add-up | 0.04 |  |
| molecules-paymentplan--field-errors | 0.05 |  |
| molecules-paymentplan--no-amount | 0.04 |  |
| molecules-paymentplan--mode-segment | 0.00 |  |
| molecules-savedviewrow--own | 0.00 |  |
| molecules-savedviewrow--own-current | 0.00 |  |
| molecules-savedviewrow--own-default | 0.00 |  |
| molecules-savedviewrow--own-shared | 0.00 |  |
| molecules-savedviewrow--own-menu-open | 0.00 |  |
| molecules-savedviewrow--renaming | 0.00 |  |
| molecules-savedviewrow--system | 0.00 |  |
| molecules-savedviewrow--system-default | 0.00 |  |
| molecules-savedviewrow--system-current | 0.00 |  |
| molecules-columnrow--visible | 0.00 |  |
| molecules-columnrow--hidden | 0.00 |  |
| molecules-columnrow--pinned | 0.00 |  |
| molecules-columnrow--renamed | 0.00 |  |
| molecules-columnrow--renaming | 0.00 |  |
| molecules-columnrow--custom | 0.00 |  |
| molecules-columnrow--dragging | 0.00 |  |
| molecules-columnrow--drop-above | 0.01 |  |
| molecules-columnrow--reorder-disabled | 0.00 |  |
| molecules-chatmessage--incoming | 0.00 |  |
| molecules-chatmessage--outgoing-seen | 0.00 |  |
| molecules-chatmessage--outgoing-sent | 0.00 |  |
| molecules-chatmessage--outgoing-delivered | 0.00 |  |
| molecules-chatmessage--comment | 0.00 |  |
| molecules-chatmessage--summary | 0.00 |  |
| molecules-chatmessage--template | 0.00 |  |
| molecules-chatmessage--email-template | 0.00 |  |
| molecules-chatmessage--ai-assistant | 0.00 |  |
| molecules-chatmessage--voice-note | 0.00 |  |
| molecules-chatmessage--voice-note-playing | 2.15 | Playing waveform bars are animated (`wv` keyframes); the two screenshots catch different phases (0.9-2.2 % between runs). Static markup is identical. |
| molecules-chatmessage--with-file | 0.00 |  |
| molecules-chatmessage--day-divider | 0.00 |  |
| molecules-chatcomposer--empty | 0.01 |  |
| molecules-chatcomposer--with-text | 0.01 |  |
| molecules-chatcomposer--email | 0.01 |  |
| molecules-chatcomposer--as-comment | 0.02 |  |
| molecules-chatcomposer--ai-reply | 0.01 |  |
| molecules-chatcomposer--ai-assisting | 0.73 |  |
| molecules-chatcomposer--ai-draft-ready | 0.01 |  |
| molecules-chatcomposer--summary-ready | 0.00 |  |
| molecules-chatcomposer--summarizing | 0.79 |  |
| molecules-chatcomposer--with-template | 0.01 |  |
| molecules-chatcomposer--with-files | 0.01 |  |
| molecules-chatcomposer--recording | 0.60 |  |
| molecules-chatcomposer--expired | 0.01 |  |
| molecules-chatcomposer--no-messages | 0.00 |  |
| atoms-tooltipprovider--data-tip | 0.00 | Bubble needs a hover: the story has a play function that dispatches mouseover; both sides screenshot the .ttip bubble. |
| atoms-tooltipprovider--icon-only-button | 0.00 |  |
| atoms-tooltipprovider--truncated-value | 0.00 |  |
