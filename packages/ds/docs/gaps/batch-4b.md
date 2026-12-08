# Gaps — batch 4b (M-46 … M-58, TooltipProvider)

- Icon atom: `ic(name, size, colour, strokeWidth)` has no stroke-width parameter in `Icon`; "Not for me" (ProposalCard) uses `p:x` at 1.5 where the prototype draws it at 2 (hairline difference, inside 2 %).
- Icon atom: the multi-colour chat icons (`fg:`) cannot be recoloured with `Icon` (`fgi(name, size, colour)`); ChatComposer exports a local `FgIcon` (in `ChatComposer/chatIcons.tsx`) that does the recolour. Candidate to move into `Icon` later.
- DragHandle atom: prototype `.col-row` uses a 20 x 28 px handle (`w-5 h-7`); the atom is 24 x 32 with a negative margin. ColumnRow writes its own handle with the prototype's classes.
- Checkbox / Switch atoms reused as they are (ColumnRow, QuestionCard "Required").
- DocumentInfoPopover: the prototype positions the pop-up (fixed, under the cell) and focuses its first button; the component renders in the flow (pass `style` to position) and leaves focus to the host. Closing, Esc and outside click are host behaviour.
- DocumentRow: the "Other documents" rows show the privacy / reminder / upload / delete buttons with `data-tip` only; the tooltip itself is the TooltipProvider.
- ProposalCard: the school logo text ("TUM"), the "Recognised in Egypt" tag, the eligibility line and the freshness line are hard-coded sample content in the prototype's `propCard`; here they are props with the same defaults.
- QuestionCard: the type menu, follow-up menu, and note toggle are opened by the host (callbacks only). `Countries Multi-select` is a choice type that is not in `QTYPES`; it uses the `question` icon as in the prototype. The preview line for non-choice types is marked GAP in the prototype ("preview not in Figma").
- RuleCard: the Reminder card is "not designed in Figma" in the prototype (built from the Rule card); built as is.
- PaymentPlan: the due-rule menu, stage menu, date input and validation are host-driven (`onDueClick`, `onStageClick`, `errors`, `sumError`). The 12-installment cap and the "min 2 installments" rule are in the component (as in the prototype markup: `opacity-30` on delete at 2, `opacity-40` on add at 12).
- ChatMessage: tick icons use `fg:seen` (colour comes from the wrapper) as in the prototype; search highlights (`mark.cp-hit`) of the in-chat search are not built (search is part of the chat header).
- ChatComposer: menus (channel switch, templates, snooze) are separate popovers in the prototype (`.cp-pop`) and not part of this component; `onChannel` / `onTemplates` tell the host to open them. Placeholder shortening (`phFit`) is not built: CSS ellipsis (`.cp-in::placeholder`) is used.
- SavedViewRow: the "more" menu is rendered open with the prototype's default absolute position; the prototype re-positions it as `fixed` from script (to escape the scrolling list). Search, sections ("System views", "My views", "Shared with team") and the save form belong to the views popover (batch 2).
- ColumnRow: drag and drop (`dragstart`, drop lines) is host behaviour; `dragging` / `dropEdge` only draw the states.
- TooltipProvider: `.ttip` CSS is in `prototype.css`; the provider mounts one `.ttip` into `document.body` (the prototype appends it at script load).
