# DataTable

Controlled table for lists of records: sortable headers, optional row selection, optional row reorder, loading and empty states. It renders; the caller sorts, filters, paginates and reorders.

## Anatomy
`div.x-table-wrap` (scrolls on x inside itself) > `table.x-table` > `caption.x-sr-only`, `thead` (`th[aria-sort]` with `button.x-table-sort`, `th.x-table-check` with a `Checkbox`) and `tbody` (`tr[aria-selected]`, `td`, or `td.x-table-empty` for the empty and loading rows). With `reorderable`, a leading `td.x-table-handle-cell` holds `button.x-table-handle`, rows carry `data-lifted`, `data-dragging` and `data-drop="before|after"` (the drop line), and a visually hidden `[aria-live=polite]` status follows the table.

## Helpers (exported from the package)
- `nextTableSort(current, key)` returns the next `TableSort | null`: a new column starts `asc`, the same column goes `asc`, `desc`, off.
- `sortTableRows(rows, sort, value)` returns a stable sorted copy; `value(row, key)` gives a string or number. Numbers compare numerically, strings with `localeCompare` (numeric).
- `paginateRows(rows, page, pageSize)` returns the rows of a 1-based page; the page is clamped into range.
- `tableSortToParam(sort)` and `tableSortFromParam(param, allowed?)` turn a `TableSort` into the `field:dir` text a URL or a server-paged API takes, and back (unknown or malformed gives null). Use them to keep the sort in the URL.
- `filterTableRows(rows, columns, filters, value)` returns the rows that pass every column filter; text ignores case and diacritics.
- `moveItem(array, from, to)` returns a copy with one item moved (`to` clamped); use it in `onReorder`.
- `reorderKeyStep(state, key, index, count)` is the keyboard reorder reducer: it returns the next lift state, the event to announce (`lift`, `move`, `drop`, `cancel`) and whether the key was handled. `reorderSlot(y, mids)` and `slotToIndex(from, slot)` map a pointer position to the drop index.

## Rules
- Controlled: keep `sort`, `selected`, the filters and the page in the parent; pass the already sorted, filtered and sliced `rows`.
- `caption` names the table for screen readers (it is visually hidden); always pass it.
- `columns[].cell` returns the cell content. Use `Avatar` + name, `Tag`, `StatusDot` with `label`, mono for ids and emails (`mono`). Dates are formatted by the app with `Intl.DateTimeFormat(locale)`.
- Row actions go in a last column with `width="min"` and a `Menu` or an `IconButton` with a label. Do not make a whole row a link; link the name.
- `selected` turns on the checkbox column; `rowLabel` names each row's checkbox ("Select Ada"). A selected row gets a `--bg-3` tint, never a coloured stripe.
- Bulk actions go in a `BulkBar` (shown only while rows are selected) or a `Toolbar` with `variant="bulk"` (always shown; disable its actions while nothing is selected).
- `hideNarrow` columns drop when the table container is narrower than 480px; the table still scrolls inside its wrapper, never the page.
- `loading` shows one `Spinner` when there are no rows, and dims the old rows when there are some. `empty` takes an `EmptyState`: "No users yet" with a create action, or "No users match “query”" naming the query.
- Sortable headers are buttons with `aria-sort` on the `th`. Only one column is sorted at a time. Each sort button (`.x-table-sort`) has a hit area of at least 24 x 24 px (WCAG 2.5.8) without changing the header height. On a touch screen it is the whole header cell, 44px down from its top; it ends with the header (30px) in a pinned column, and where a filter row or rows with `onCurrentChange` follow, which take their own taps.
- `reorderable` adds a leading drag handle per row, named `labels.reorderHandle(rowLabel)`. Pointer: drag the handle; a 2px accent line shows where the row lands. Keyboard: Space or Enter lifts the row, ArrowUp/ArrowDown (Home/End) move it, Space or Enter drops it, Escape cancels; each step is announced politely. `onReorder(fromIndex, toIndex)` gets indexes into `rows`; apply them with `moveItem` and save the order.
- Reorder is disabled while a sort is active (`sort` set), while `loading`, and with fewer than two rows: the handles stay in place, disabled. A manual order and a sorted view do not mix; clear the sort to reorder. Reorder the full list, not one page of it, or map the page indexes back yourself.
- `maxHeight` makes the rows scroll inside the table while the header stays: a CSS length, or `"fill"` for the height the parent leaves. The wrapper is then a named region that takes the focus, so the arrow keys scroll it.
- `columns[].filter` with `filters` and `onFiltersChange` puts a filter under the header: `"text"`, or a list of choices. Filter the rows with `filterTableRows(rows, columns, filters, value)`, go back to page 1, and show the active filters outside the table too (`FilterChip` or a line with "Clear filters"). The filter row is hidden while `stack` shows cards: give phones a filter above the table.
- `hiddenColumns` leaves columns out; pair it with `ColumnMenu`, which says how many are hidden. Clear the filter of a column you hide.
- `columns[].resizable` with `widths` and `onWidthsChange` puts a handle on the header's edge: drag it, use the arrow keys (Shift for bigger steps, Home and End for the limits), or click it (Enter) to fit the column to its longest value, so dragging is never needed (WCAG 2.5.7). The first change fixes every column at its present width; long values then wrap. Offer "Reset columns" and remember the widths. Touch screens show no handles.
- `current` marks the one row that is open or that the commands act on (`aria-current`, an accent tint); it is not the checkbox selection. `onCurrentChange` runs on a click anywhere on the row. Give the name cell a button or a link that does the same, since a row cannot be reached by keyboard.
- `bare` drops the frame inside a `Card flush` or a panel.
- `labels` (`DataTableLabels`: `selectAll`, `selectRow(rowLabel)`, `sortedAsc`, `sortedDesc`, `loading`, `reorderColumn`, `reorderHandle(rowLabel)`, `lifted(rowLabel)`, `moved(pos, total)`, `dropped(pos, total)`, `cancelled`, `sortBy`, `sortNone`, `sortOption(column, dir)`, `filter(column)`, `filterAll`, `resize(column)`) overrides the English defaults.

## Responsive
- The table scrolls inside `.x-table-wrap`, never the page. The select column stays pinned at the start while it scrolls.
- `columns[].sticky` (`"start"` or `"end"`) pins a column the same way; use `sticky="end"` on the row-actions column so the actions stay in view on a phone.
- `stack` turns each row into a card of "label: value" lines when the table container is under 480px (a container query, so it also works in a narrow panel). Each cell takes its label from `columns[].label`, or from `header` when that is a string. The value flows beside its label as it does in the table, so a cell may hold an icon and text, or two lines. What a cell holds stays inside the card: long values break, mono and `width: "min"` cells included, and a row of buttons, badges or tags wraps. With `reorderable`, the drag handle stands at the end of the first line of the card. Sort headers are hidden in stack mode, out of the tab order too, and the header cell keeps the column's name for screen readers; with `onSortChange` and at least one sortable column the table shows its own "Sort by" `Select` there instead (`labels.sortBy`, `sortNone`, `sortOption(column, dir)`), and hides it again at wider sizes. Option names come from `columns[].label`, else a string `header`, else the key.
- With `stack` the table gets explicit `table`, `rowgroup`, `row`, `columnheader` and `cell` roles, because `display: block` drops the native table semantics in some browsers.
