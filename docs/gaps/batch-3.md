# Gaps — batch 3 (molecules M-19 … M-28, M-68)

- EditableField: hover / focus-visible affordances (pen, chevron, "+ Add") are CSS `:hover` — no prop forces them; they show on real hover only.
- EditableField (and every editor): the Undo toast ("… updated"), the saved flash and the follow-up of Tab (`fcNext`) are the host's job; components expose `onSave`, `onCancel`, `onTab`, `saved`.
- FieldEditor Numbers: the prototype has no field of type `num` in `FC_DEF` (no min / max defined, would give NaN); component defaults are min 0 / max 100 (props `min`, `numMax`).
- FieldEditor: the `k==='labels'` special case of the prototype (create label from the list) is exposed as `creatable` + `onCreateLabel`; adding the new label to `options` is the host's job (`lblAdd`, `LABELS`).
- FieldEditor / ListEditor: `fcOpen` for `screen` (Schedule Appointment dialog) is not part of the editor — host decides.
- OptionList filter variant: the column-filter popover (`.pop2`, "Select all" ↔ "Clear Selection" as a small text button with "n selected") is not drawn here; this component draws the filter-panel field menu (`.ff-menu` footer). Belongs to the Table batch.
- OptionList filter variant: the date / "dq" / "nc" / duplicate filter bodies of `filterBody` are not covered (only single and multi value lists).
- CopyText: prototype CSS gives `.cp-txt` `cursor:pointer` (a later rule overrides `cursor:default`); the brief says "no cursor change" — kept as the prototype CSS has it. Tooltip "Copy" uses the Tooltip atom (shows on hover / focus), the Tooltip story is not pixel-compared (needs a real hover).
- RichTextEditor: font size, text style, colour, image and link buttons have no behaviour in the prototype ("not wired"); `onNotWired` lets the host show its toast.
- FileDropzone: the prototype's `st.drag` is driven by drag events of the dialog; here the zone follows real `dragover` / `drop` itself (prop `drag` overrides). The wizard image drop has no file-type / size check in the prototype and none here.
- Storybook `play` functions do not run in the static iframe used by the compare, so "typed search" states use the added props `defaultQuery` (OptionList, CountryCodePicker) — story helper only, not a prototype behaviour.
- Tokens: none missing. Label swatches (`LBL_SW`) are data, written as `#` + digits built at runtime; their display uses `var(--raw-xxxxxx)` / `var(--c-green-500)`; colours picked with the native colour input are used as picked.
