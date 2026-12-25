# ColumnMenu

Button that shows and hides the columns of a DataTable, says how many are hidden, and puts everything back.

## Anatomy
`Button` (secondary, with the count of hidden columns in its text) + a `Popover` `.x-column-menu` > `ul.x-column-menu-list` of `Checkbox` and, with `onReset`, `.x-column-menu-foot`.

## Rules
- Put it in the head of the `Card` or the filter panel that holds the table. Offer it from about seven columns up; with fewer, choose the right columns instead.
- `hidden` is the same `Set` you pass to `DataTable` `hiddenColumns`. Remember the choice for each person and each list.
- The text of the button carries the count ("Columns, 2 hidden"), so nobody looks for a value that is only out of sight.
- `required` keeps a column on: the name and the second identifier of a row are never hidden.
- `onReset` clears the hidden columns and the `widths` of the table.
- `labels` (`ColumnMenuLabels`: `columns`, `hidden(count)`, `reset`) overrides the English defaults.
