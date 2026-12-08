# Compare — batch 3 (molecules M-19 … M-28, M-68: fields and editors)

Method: `scripts/compare.py` per story (re-run with `scripts/recompare.py` from `batch-3.json`). Editor stories: `--setup` builds a cell with the prototype's own `fc()` on `S.leads[0]` (values set in `r.f`), calls the real `fcOpen()` and screenshots `.fc-ed`; the story side is the editor drawn `inline` in a 220 px cell column (width = the cell, as `place()` does). Cells: the prototype's `fc(row,key)` in the same 220 px column. OptionList editor stories compare the whole `.fc-ed` box with the footer removed in the setup (the footer belongs to FieldEditor); OptionList filter stories compare `.ff-menu` of the real `filterBody('leads')`. CountryCodePicker compares `.fc-codes` after clicking the flag button of the real phone editor. Calendar modes are reached by clicking the title as a user does.

Summary: **99 stories, 97 with a prototype counterpart, 95 at ≤ 2 % and same size.** Above: EditableField Saved (animation frame), LabelForm create row (capture artifact). Not comparable: CopyText tooltip (needs a real hover) and CopyText empty (prototype returns the text "—").

| story id | mismatch % | note |
|---|---|---|
| molecules-editablefield--short-text | 0.00 |  |
| molecules-editablefield--empty | 0.00 |  |
| molecules-editablefield--long-text | 0.00 |  |
| molecules-editablefield--numbers | 0.00 |  |
| molecules-editablefield--date-value | 0.00 |  |
| molecules-editablefield--age | 0.00 |  |
| molecules-editablefield--single-selection | 0.00 |  |
| molecules-editablefield--single-custom-view | 0.00 |  |
| molecules-editablefield--single-avatar | 0.00 |  |
| molecules-editablefield--multiple-selection | 0.00 |  |
| molecules-editablefield--multiple-one-tag | 0.00 |  |
| molecules-editablefield--multiple-single-value | 0.00 |  |
| molecules-editablefield--dropdown | 0.00 |  |
| molecules-editablefield--country | 0.00 |  |
| molecules-editablefield--phone | 1.86 | phone flag emoji anti-aliasing |
| molecules-editablefield--phone-no-code | 0.00 |  |
| molecules-editablefield--phone-empty | 0.00 |  |
| molecules-editablefield--copy-on-click | 0.00 |  |
| molecules-editablefield--copied | 0.00 |  |
| molecules-editablefield--locked | 0.00 |  |
| molecules-editablefield--locked-empty | 0.00 |  |
| molecules-editablefield--editing | 0.00 |  |
| molecules-editablefield--saved | 5.71 | fcSaved is a 900 ms animation: the two sides are captured at different frames |
| molecules-editablefield--multiple-labels | 0.00 |  |
| molecules-fieldeditor--short-text | 0.00 |  |
| molecules-fieldeditor--short-text-required-error | 0.00 |  |
| molecules-fieldeditor--short-text-invalid | 0.00 |  |
| molecules-fieldeditor--long-text | 0.01 |  |
| molecules-fieldeditor--numbers | 0.00 |  |
| molecules-fieldeditor--numbers-error | 0.00 |  |
| molecules-fieldeditor--date-picker | 0.03 |  |
| molecules-fieldeditor--date-of-birth | 0.01 |  |
| molecules-fieldeditor--date-of-birth-empty | 0.01 |  |
| molecules-fieldeditor--single-selection | 0.01 |  |
| molecules-fieldeditor--single-few-options | 0.01 |  |
| molecules-fieldeditor--single-with-none-row | 0.01 |  |
| molecules-fieldeditor--multiple-selection | 0.04 |  |
| molecules-fieldeditor--multiple-empty | 0.01 |  |
| molecules-fieldeditor--multiple-labels | 0.01 |  |
| molecules-fieldeditor--dropdown | 0.01 |  |
| molecules-fieldeditor--dropdown-no-search | 0.01 |  |
| molecules-fieldeditor--country | 0.01 |  |
| molecules-fieldeditor--single-plain-text | 0.01 |  |
| molecules-fieldeditor--create-label-flow | 0.01 | initial state only; the create flow is interactive |
| molecules-optionlist--single-no-search | 0.11 |  |
| molecules-optionlist--single-with-search | 0.01 |  |
| molecules-optionlist--multi | 0.02 |  |
| molecules-optionlist--with-none-row | 0.01 |  |
| molecules-optionlist--create-row | 0.09 |  |
| molecules-optionlist--filter-multi | 0.03 |  |
| molecules-optionlist--filter-multi-picked | 0.04 |  |
| molecules-optionlist--filter-with-search | 0.08 |  |
| molecules-optionlist--filter-single | 0.03 |  |
| molecules-optionlist--interactive-filter | 0.08 | interactive story; initial state = filter-with-search without a pick |
| molecules-optionlist--no-results | 0.03 |  |
| molecules-calendar--days | 0.08 |  |
| molecules-calendar--no-selection | 0.06 |  |
| molecules-calendar--years | 0.07 |  |
| molecules-calendar--months | 0.07 |  |
| molecules-calendar--date-of-birth | 0.06 |  |
| molecules-calendar--date-of-birth-empty | 0.06 |  |
| molecules-countrycodepicker--list | 0.01 |  |
| molecules-countrycodepicker--selected | 0.01 |  |
| molecules-countrycodepicker--search | 0.00 |  |
| molecules-countrycodepicker--no-matches | 0.00 |  |
| molecules-phoneeditor--with-code | 0.00 |  |
| molecules-phoneeditor--empty | 0.00 |  |
| molecules-phoneeditor--no-code | 0.00 |  |
| molecules-phoneeditor--unknown-code | 0.00 |  |
| molecules-phoneeditor--country-list-open | 0.00 | box only (the list is compared in CountryCodePicker); list is absolutely positioned outside the box |
| molecules-phoneeditor--error | 0.00 |  |
| molecules-phoneeditor--whatsapp | 0.00 |  |
| molecules-labelform--default | 0.04 |  |
| molecules-labelform--empty-name | 0.04 |  |
| molecules-labelform--colour | 0.04 |  |
| molecules-labelform--already-exists | 0.04 |  |
| molecules-labelform--create-row | 22.22 | images identical; the story capture has a faint 1-px tint on the button edge (transition frame) that stretches the content crop, so size / mismatch read 22 % |
| molecules-copytext--idle | 0.00 |  |
| molecules-copytext--tooltip-copy | — | not comparable: the prototype tooltip needs a real hover; markup equals Idle |
| molecules-copytext--copied | 0.00 |  |
| molecules-copytext--many-values | 0.00 |  |
| molecules-copytext--empty | — | not comparable: the prototype returns the text "—", no element |
| molecules-copytext--icon-button | 0.00 |  |
| molecules-copytext--icon-button-copied | 0.00 |  |
| molecules-richtexteditor--empty | 0.00 |  |
| molecules-richtexteditor--filled | 0.00 |  |
| molecules-richtexteditor--near-limit | 0.00 |  |
| molecules-noteeditor--empty | 0.00 |  |
| molecules-noteeditor--filled | 0.00 |  |
| molecules-noteeditor--compact | 0.00 |  |
| molecules-filedropzone--document-empty | 0.00 |  |
| molecules-filedropzone--document-drag-over | 0.00 |  |
| molecules-filedropzone--document-error | 0.00 |  |
| molecules-filedropzone--document-chosen | 0.05 |  |
| molecules-filedropzone--document-uploading | 0.00 |  |
| molecules-filedropzone--document-done | 0.05 |  |
| molecules-filedropzone--document-failed | 0.05 |  |
| molecules-filedropzone--images-empty | 0.00 |  |
| molecules-filedropzone--images-chosen | 0.02 |  |

Behaviour checked by script in the built Storybook (Playwright): Enter / Esc / Tab / Shift+Tab / outside press on Short Text; invalid e-mail and Numbers-only errors keep the editor open; stepper; arrows + Enter in a single list with and without search; Multiple Apply (n); Ctrl+Enter on Long Text; day pick on Date; phone Enter saves `[code, digits]`, empty saves `null`; flag button + search + Enter replaces the code; create-label flow.
