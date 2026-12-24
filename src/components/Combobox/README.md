# Combobox

Text box that filters a fixed list of options as you type and picks one value, or several shown as removable chips, with an optional row to create a missing option.

## Anatomy
`div.x-combobox[data-invalid][data-disabled][data-readonly][aria-busy]` > `label.x-combobox-label` (unless `hideLabel`), `div.x-combobox-field` (the popup's anchor) holding `div.x-combobox-box` (a `Tag` per chosen value when multiple, `input.x-combobox-input[role=combobox]`, a `.x-combobox-spinner` while loading and an `IconButton.x-combobox-clear`) and the popup `div.x-combobox-list[role=listbox]` of `div.x-list-row.x-combobox-option[role=option]` (drawn like `ListRow`); then `div.x-combobox-status[aria-live=polite]` for the no-results and loading line, and a `FieldMessage.x-combobox-note` for `hint` or `error`.

## Rules
- Use it for a list the caller already holds (tens to a few hundred options). For results a server searches, use `SearchPicker`; for a short list with no typing, use `Select` or `RadioGroup`.
- `label` is required and names both the box and the list. It is shown above the box; `hideLabel` keeps it as `aria-label` only, when a heading or a column already names the box.
- `value` is `string | null` (single) or `string[]` with `multiple`. Single closes the list after a pick; multiple keeps it open, toggles the option and shows the values as chips before the input.
- The default filter is a contains match on the label that ignores case and Vietnamese diacritics (`"da nang"` finds "Đà Nẵng"). Pass `filter` to match on `meta` or other fields; `comboboxFilter`, `foldText`, `comboboxRows` and `comboboxKey` are exported pure helpers.
- `onCreate` adds a "Create “text”" row when the text matches no option exactly. The caller adds the new option to `options` and to `value`.
- Focus stays in the input. ArrowDown and ArrowUp open the list and move the active option over enabled rows, wrapping at the ends; Home and End jump while the list is open; Enter picks; Tab closes. Escape closes the list and stops there, so it does not close a parent dialog; a second Escape empties the box (single: clears the value); a third reaches the dialog. Backspace on an empty box removes the last chip.
- A `disabled` option is shown but skipped by the arrows and ignored by Enter and click. The active option is a tint and a 1px accent border, never a coloured stripe; chosen options carry a check.
- `hint` renders one `FieldMessage` line under the box; `error` replaces it, is announced (`role="alert"`) and marks the box invalid (`aria-invalid`, red border). Both are linked with `aria-describedby`, after any ids you pass there. `invalid` alone is for an error shown elsewhere.
- `readOnly` shows the value but nothing can change it: the input is `readonly` and still focusable, the list does not open, chips have no remove button and there is no clear button. Use it for a role that may see but not edit; use `disabled` when the field does not apply now.
- `loading` is for options still on their way: a spinner sits in the box, `labels.loading` shows in the status line (announced politely), the root has `aria-busy`, and the value cannot change until it ends.
- `minSelected` (multiple) keeps the last values: with that many or fewer chosen, chips lose their remove button, chosen options are disabled in the list, and Backspace does nothing. The clear button is never shown while `minSelected` is set. Say why in `hint` ("Keep at least one operation").
- `labels` (`ComboboxLabels`: `noResults`, `create(text)`, `remove(label)`, `clear`, `loading`) overrides the English defaults; ship `vi` strings.
- `required` draws the asterisk and sets `aria-required`. A native form does not submit while nothing is chosen; text without a choice is dropped on blur, but Enter can submit before that, so check the value on save too.
