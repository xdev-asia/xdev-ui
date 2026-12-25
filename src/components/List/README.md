# List

Plain list that holds rows (`ListRow as="li"`) or other items: no bullets, no indent, one column with a gap.

## Anatomy

`ul.x-list` (or `ol` with `ordered`) with optional `data-gap`. Items are the app's own `li` elements, usually `ListRow as="li"`.

## Rules

- Use it for any list of rows, so apps do not each reset `list-style` and padding.
- Default gap is 2px, the spacing `ListRow` asks for between selectable rows. Pass `gap={2}` (8px) when rows carry buttons and need room to breathe.
- No dividers between selectable rows; for settings use `SettingRow`, which brings its own divider.
- Give the list an `aria-label` when nothing above it names it.
- For long reading text with bullets, use `Prose` instead.

## Rows that travel

`useRowTravel(ref)` lets the other rows close up or make room (180ms) when a row is added, removed or moved, so people see where things went. Call it in the component that holds the rows.

```tsx
const list = useRef<HTMLElement>(null);
useRowTravel(list);
return <List ref={list} aria-label="Orders">{orders.map((o) => <ListRow key={o.id} as="li" title={o.name} />)}</List>;
```

- Each row needs a stable `key`; an index as key moves the wrong rows.
- Change the data on the click. The removed row is gone at once and the others show it; offer Undo in a toast.
- A second change turns the rows round from where they are. Nothing moves under reduced motion, above 100 rows, or when only the window or the height of a row changed.
- Not for sorting, filtering, paging or live typing: those are instant. `DataTable` and `SortableList` do not use it.
- Rows that arrive by themselves must not push a row away under the pointer. Hold them while a pointer is down, the mouse moves over the list or focus is in it, and show a button with their number.
