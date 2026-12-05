# Table

Hand-written table parts (`Table`, `Thead`, `Tbody`, `Tr`, `Th`, `Td`) on the `DataTable` frame, for rows a `columns` + `rows` table cannot express: `colSpan`, an expandable detail row under a row, row headers, cells you build.

## Anatomy
`div.x-table-wrap[data-bare]` > `table.x-table` > optional `caption.x-sr-only`, `thead`, `tbody`, `tr[data-selected]`, `th` and `td` with `data-align` and `data-width` (and `.ws-mono`). The same CSS as `DataTable`, so the two look like one table.

## Rules
- Prefer `DataTable` for a list of records: it brings sorting, selection, loading, empty, reorder and the phone `stack` mode. Use these parts when a row does not map to one record per line (a detail row with `colSpan`, a totals row, a row header), or for a small static table.
- Name the table: `caption` (visually hidden) or `aria-label`.
- Each part takes the HTML attributes of its element, so `colSpan`, `scope`, `data-*` test hooks, `id` and handlers go straight through. `className` and other attributes of `Table` land on the `table`; `wrapClassName` is for the scrolling frame.
- `Th` and `Td` take the column switches of `DataTableColumn`: `align="end"` for numbers and row actions, `width="min"` to shrink a column to its content, `mono` for ids, keys and paths (mono cells do not wrap).
- `Th` in `Thead` heads a column; pass `scope="row"` for a row header in `Tbody` (drawn without the head background).
- `Tr selected` gives the selected tint (an open detail row, a picked row); state is a tint, never a coloured stripe.
- The frame scrolls sideways inside itself on a narrow screen; the page does not. Put a minimum width on the `table` (`className`) when its columns need it.
- `bare` drops the frame's border, radius and background when the table already sits in a `Card`, a `Dialog` or a panel.
- For an empty table render one `Tr` with a `Td colSpan={n}` holding an `EmptyState`; for loading, a `Spinner` in the same place.
