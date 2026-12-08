# Gaps — batch 4a (molecules M-29 … M-45, M-71)

- Banner: the inventory lists an "info" tone, but the prototype has none; the only info-style notice is `hintBox` (secondary-100), built as `tone="hint"`. Tones built: hint, success, danger (layouts card / alert / strip).
- EmptyState: prototype marks the per-table empty copy as a GAP ("Nothing here yet" is a placeholder); built as written.
- EmptyState / NotificationCard: "No Notifications Yet" lives in `NotificationEmpty` (exported from NotificationCard); the EmptyState story renders it.
- StatCard: in the prototype the `category` icon of the "Active Programs" KPI draws nothing (`npI('category')` finds no icon), so that tile is blank there; the story uses another icon. Component accepts any registry icon.
- StatCard / ActivityLogRow / TaskRow / NotificationCard / NoteRoleBadge: `data-tip` is emitted as in the prototype, but the prototype's global tooltip handler is not in this project, so the tips do not show on hover.
- Pager: "per page" menu reuses `DropdownMenu` (anchored); the prototype's `localStorage` persistence of page size and the page / size state per table key are host behaviour, not in the component. Page numbers logic is exported as `pageNumbers()`.
- Pager: `goTo` prop stands for the prototype's `key && pages > 1` rule (field only for tables that have a key).
- CollapsiblePanel: `PANEL_TIPS` texts are not baked in; pass `tip`. The panel start state is open (prototype `S.pcol` empty); `force` / `data-force` (wizard variant) not exposed.
- InfoField `row`: value is a node; in the prototype it is the editable table cell (`fcL`), which belongs to EditableField.
- InfoSection: the edit pencil only calls `onEdit` (prototype shows a toast "Edit section — not part of this flow").
- NoteComposer: date / channel fields are the native `.inp` input and select as in the prototype (not TextInput / SelectButton). `NoteEditor` (batch 3) is used for the editor area. The follow-up picker panel of the popover (`.np-fu`: Today / Tomorrow / Next week, date, channel buttons) is not built; it can be passed as `children`. Not in the inventory row.
- NoteCard `row`: the popover's own inline menu (`.nmenu` Edit / Delete), delete confirmation (`.nconf`) and edit textarea are not part of the component; ⋮ calls `onMenu`. Partner and system notes have no ⋮ (read only).
- AppointmentCard: day / month / time are passed already formatted; status colours (`stChip`) and the action to button mapping are inside the component.
- KanbanCard: drag and drop (`draggable`) is only the attribute; `data-kbid`, `data-act` hooks are omitted. Ready / progress colours derive from props (`stage`, `steps`, `done`).
- Icons: prototype `ic(name, size, color, strokeWidth)` passes a stroke width in a few places (Add Stage plus = 2); `Icon` has no such prop (compare 0 %, no visible difference).
- Raw tokens: none missing (used `--raw-f9f0e9`, `--raw-0694a2`).
