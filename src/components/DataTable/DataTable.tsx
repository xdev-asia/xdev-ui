import { useEffect, useRef, useState, type JSX, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { Checkbox } from "../Checkbox/Checkbox";
import { Icon } from "../Icon/Icon";
import { Select } from "../Select/Select";
import { Spinner } from "../Spinner/Spinner";
import { ColumnResizer } from "./ColumnResizer";
import { nextTableSort, tableSortFromParam, tableSortToParam } from "./table-helpers";
import { moveItem, reorderKeyStep, reorderSlot, slotToIndex, type ReorderKeyState } from "./table-reorder";
import { COLUMN_DEFAULT, LEAD_WIDTH, tableWidth, type TableWidths } from "./table-widths";

export type TableSortDir = "asc" | "desc";
export interface TableSort {
  key: string;
  dir: TableSortDir;
}

export interface DataTableColumn<Row> {
  key: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: "start" | "end";
  /** Set the cell in the mono face. */
  mono?: boolean;
  /** Dropped when the table container is narrower than 480px. */
  hideNarrow?: boolean;
  /** "min" shrinks to content (checkbox, row actions). Default "auto". */
  width?: "auto" | "min";
  /** Pin the column to an edge while the table scrolls sideways. "end" keeps a row-actions column reachable on a phone. */
  sticky?: "start" | "end";
  /** The column's name in words: the cell label in `stack` mode, and the name of its filter and its resize handle. Default: `header` when it is a string. */
  label?: string;
  /** A filter under the header (with `onFiltersChange`): "text" for a text box, or the choices of a select. */
  filter?: "text" | { value: string; label: string }[];
  /** A handle on the header's edge (with `onWidthsChange`). */
  resizable?: boolean;
}

export interface DataTableLabels {
  selectAll: string;
  selectRow: (rowLabel: string) => string;
  sortedAsc: string;
  sortedDesc: string;
  loading: string;
  /** Visually hidden header of the drag-handle column. */
  reorderColumn: string;
  /** Accessible name of a row's drag handle ("Reorder Ada"). */
  reorderHandle: (rowLabel: string) => string;
  /** Announced when a row is lifted with Space or Enter. */
  lifted: (rowLabel: string) => string;
  /** Announced after each arrow key move; `pos` is 1-based. */
  moved: (pos: number, total: number) => string;
  /** Announced when the row is dropped; `pos` is 1-based. */
  dropped: (pos: number, total: number) => string;
  /** Announced when Escape puts the row back. */
  cancelled: string;
  /** Label of the sort select that replaces the sort headers in `stack` mode. */
  sortBy: string;
  /** The sort select's option for no sort. */
  sortNone: string;
  /** One sort select option: a column name and a direction ("Name, ascending"). */
  sortOption: (column: string, dir: TableSortDir) => string;
  /** Accessible name of a column filter. */
  filter: (column: string) => string;
  /** The choice of a select filter that filters nothing. */
  filterAll: string;
  /** Accessible name of a column's resize handle. */
  resize: (column: string) => string;
}

const DEFAULT_LABELS: DataTableLabels = {
  selectAll: "Select all rows",
  selectRow: (rowLabel) => `Select ${rowLabel}`,
  sortedAsc: "sorted ascending",
  sortedDesc: "sorted descending",
  loading: "Loading…",
  reorderColumn: "Order",
  reorderHandle: (rowLabel) => `Reorder ${rowLabel}`,
  lifted: (rowLabel) => `${rowLabel} lifted. Use the up and down arrow keys to move it, Space to drop it, Escape to cancel.`,
  moved: (pos, total) => `Moved to position ${pos} of ${total}.`,
  dropped: (pos, total) => `Dropped at position ${pos} of ${total}.`,
  cancelled: "Reorder cancelled. The row is back in its place.",
  sortBy: "Sort by",
  sortNone: "Default order",
  sortOption: (column, dir) => `${column}, ${dir === "asc" ? "ascending" : "descending"}`,
  filter: (column) => `Filter ${column}`,
  filterAll: "All",
  resize: (column) => `Resize ${column}`,
};

export interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Visually hidden <caption>; names the table. */
  caption: string;
  /** Accessible name of a row for its select checkbox. Default: the row key. */
  rowLabel?: (row: Row) => string;
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  /** Turns on the checkbox column. */
  selected?: ReadonlySet<string>;
  onSelectedChange?: (next: Set<string>) => void;
  loading?: boolean;
  /** Shown in place of the body when rows is empty and not loading (an EmptyState). */
  empty?: ReactNode;
  /** Adds a leading drag-handle column. Handles are disabled while `sort` is set or `loading`. */
  reorderable?: boolean;
  /** Called with the row's old and new index in `rows` after a pointer or keyboard drop. */
  onReorder?: (fromIndex: number, toIndex: number) => void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<DataTableLabels>;
  /**
   * Below a 480px-wide container, show each row as a card of "label: value" lines instead of a sideways-scrolling
   * table. Header cells stay for screen readers. With `onSortChange` and sortable columns, a "Sort by" select takes the
   * place of the sort headers there (it is hidden at wider sizes).
   */
  stack?: boolean;
  /** Text or choice of each column filter, by column key. */
  filters?: Readonly<Record<string, string>>;
  /** Shows the filter row for columns with `filter`. The caller filters the rows (`filterTableRows`) and goes back to page 1. */
  onFiltersChange?: (next: Record<string, string>) => void;
  /** Keys of columns left out, usually set by a `ColumnMenu`. */
  hiddenColumns?: ReadonlySet<string>;
  /** Column widths in px, by column key. Empty: sized by the content. */
  widths?: TableWidths;
  /** Shows the resize handles of columns with `resizable`. */
  onWidthsChange?: (next: Record<string, number>) => void;
  /**
   * The rows scroll inside the table under a header that stays: a CSS length ("24rem"), or "fill" for the height the
   * parent leaves (a flex column, or a parent with a height).
   */
  maxHeight?: string;
  /** Drops the frame when the table already sits in a Card or a panel. */
  bare?: boolean;
  /** Key of the one row that is open or that the commands act on. Not the checkbox selection. */
  current?: string | null;
  /** A click anywhere on a row. Mouse shortcut only: also put a button or a link in the name cell for the keyboard. */
  onCurrentChange?: (key: string) => void;
  className?: string;
}

/** What the reorder wrapper adds to the plain table. */
interface ReorderParts<Row> {
  /** Rows in display order (a lifted row shows at its new place). */
  rows: Row[];
  handle: (row: Row, index: number) => ReactNode;
  rowAttrs: (row: Row, index: number) => Record<string, string | undefined>;
  live: ReactNode;
}

/** Clicks on a control in a row, and the end of a text selection, are not clicks on the row. */
function isRowClick(e: MouseEvent<HTMLElement>): boolean {
  if ((e.target as Element).closest("a, button, input, select, textarea, label, summary, [role=menu], [role=menuitem]")) return false;
  return !window.getSelection()?.toString();
}

export function DataTable<Row>(props: DataTableProps<Row>): JSX.Element {
  return props.reorderable ? <ReorderableTable<Row> {...props} /> : renderTable(props);
}

function renderTable<Row>({
  columns: allColumns,
  rows,
  rowKey,
  caption,
  rowLabel,
  sort,
  onSortChange,
  selected,
  onSelectedChange,
  loading,
  empty,
  labels,
  stack,
  filters,
  onFiltersChange,
  hiddenColumns,
  widths,
  onWidthsChange,
  maxHeight,
  bare,
  current,
  onCurrentChange,
  className,
}: DataTableProps<Row>, reorder?: ReorderParts<Row>): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const shown = reorder ? reorder.rows : rows;
  const selectable = selected !== undefined;
  const keys = rows.map(rowKey);
  const picked = keys.filter((k) => selected?.has(k)).length;
  const all = keys.length > 0 && picked === keys.length;
  const toggleAll = (): void => {
    const next = new Set(selected);
    for (const k of keys) {
      if (all) next.delete(k);
      else next.add(k);
    }
    onSelectedChange?.(next);
  };
  const toggleRow = (k: string): void => {
    const next = new Set(selected);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    onSelectedChange?.(next);
  };
  const columns = hiddenColumns?.size ? allColumns.filter((c) => !hiddenColumns.has(c.key)) : allColumns;
  const lead = (selectable ? 1 : 0) + (reorder ? 1 : 0);
  const colSpan = columns.length + lead;
  const filterRow = Boolean(onFiltersChange) && columns.some((c) => c.filter);
  const fixed = widths && Object.keys(widths).length ? widths : null;
  const setFilter = (key: string, value: string): void => {
    const next = { ...filters };
    if (value) next[key] = value;
    else delete next[key];
    onFiltersChange?.(next);
  };
  const cellAttrs = (c: DataTableColumn<Row>) => ({
    "data-align": c.align === "end" ? "end" : undefined,
    "data-width": c.width === "min" ? "min" : undefined,
    "data-hide-narrow": c.hideNarrow ? "true" : undefined,
    "data-sticky": c.sticky,
  });
  // A table whose rows or cells are display:block can lose its table role in some browsers; stack mode states the roles.
  const role = (r: string): string | undefined => (stack ? r : undefined);
  const labelOf = (c: DataTableColumn<Row>): string | undefined => (stack ? (c.label ?? (typeof c.header === "string" ? c.header : undefined)) : undefined);
  // Stack mode hides the sort headers, so the sort moves into a select shown only while the rows are stacked.
  const sortable = stack && onSortChange ? columns.filter((c) => c.sortable) : [];
  const nameOf = (c: DataTableColumn<Row>): string => c.label ?? (typeof c.header === "string" ? c.header : c.key);
  return (
    <div
      className={cx("x-table-wrap", className)}
      aria-busy={loading ? true : undefined}
      data-loading={loading && rows.length ? "" : undefined}
      data-stack={stack ? "" : undefined}
      data-bare={bare ? "" : undefined}
      data-fixed={fixed ? "" : undefined}
      // A region that scrolls takes the focus, so the arrow keys scroll it (Safari does not do this by itself).
      {...(maxHeight ? { "data-scroll": maxHeight === "fill" ? "fill" : "", style: maxHeight === "fill" ? undefined : { maxHeight }, role: "region", "aria-label": caption, tabIndex: 0 } : null)}
    >
      {sortable.length ? (
        <div className="x-table-stack-sort">
          <Select
            label={l.sortBy}
            value={tableSortToParam(sort) ?? ""}
            onChange={(e) => onSortChange?.(tableSortFromParam(e.target.value, sortable.map((c) => c.key)))}
            options={[
              { value: "", label: l.sortNone },
              ...sortable.flatMap((c) => (["asc", "desc"] as const).map((dir) => ({ value: `${c.key}:${dir}`, label: l.sortOption(nameOf(c), dir) }))),
            ]}
          />
        </div>
      ) : null}
      <table className="x-table" role={role("table")} style={fixed ? { width: tableWidth(fixed, columns.map((c) => c.key), lead) } : undefined}>
        <caption className="x-sr-only">{caption}</caption>
        {fixed ? (
          <colgroup>
            {Array.from({ length: lead }, (_, i) => (
              <col key={i} style={{ width: LEAD_WIDTH }} />
            ))}
            {columns.map((c) => (
              <col key={c.key} style={{ width: fixed[c.key] ?? COLUMN_DEFAULT }} />
            ))}
          </colgroup>
        ) : null}
        <thead role={role("rowgroup")}>
          <tr role={role("row")}>
            {reorder ? (
              <th scope="col" role={role("columnheader")} className="x-table-handle-cell" data-width="min">
                <span className="x-sr-only">{l.reorderColumn}</span>
              </th>
            ) : null}
            {selectable ? (
              <th scope="col" role={role("columnheader")} className="x-table-check" data-width="min">
                <Checkbox aria-label={l.selectAll} checked={all} indeterminate={picked > 0 && !all} onChange={toggleAll} disabled={!rows.length} />
              </th>
            ) : null}
            {columns.map((c) => {
              const dir = sort?.key === c.key ? sort.dir : undefined;
              return (
                <th
                  role={role("columnheader")}
                  key={c.key}
                  scope="col"
                  data-col={onWidthsChange ? c.key : undefined}
                  data-resizable={onWidthsChange && c.resizable ? "" : undefined}
                  {...cellAttrs(c)}
                  // While the rows are stacked the button is hidden, and the column would lose its name with it.
                  aria-label={c.sortable ? labelOf(c) : undefined}
                  aria-sort={c.sortable ? (dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none") : undefined}
                >
                  {c.sortable ? (
                    <button type="button" className="x-table-sort" onClick={() => onSortChange?.(nextTableSort(sort, c.key))}>
                      {c.header}
                      {dir ? <Icon name={dir === "asc" ? "arrow-up" : "arrow-down"} size={12} /> : null}
                      {dir ? <span className="x-sr-only">{dir === "asc" ? l.sortedAsc : l.sortedDesc}</span> : null}
                    </button>
                  ) : (
                    c.header
                  )}
                  {onWidthsChange && c.resizable ? <ColumnResizer columnKey={c.key} label={l.resize(nameOf(c))} widths={widths ?? {}} onWidthsChange={onWidthsChange} /> : null}
                </th>
              );
            })}
          </tr>
          {filterRow ? (
            <tr role={role("row")} className="x-table-filters">
              {Array.from({ length: lead }, (_, i) => (
                <td key={i} role={role("cell")} className={selectable && i === lead - 1 ? "x-table-check" : "x-table-handle-cell"} />
              ))}
              {columns.map((c) => {
                const value = filters?.[c.key] ?? "";
                return (
                  <td key={c.key} role={role("cell")} {...cellAttrs(c)}>
                    {c.filter === "text" ? (
                      <input type="search" className="x-table-filter" aria-label={l.filter(nameOf(c))} autoComplete="off" value={value} data-on={value ? "" : undefined} onChange={(e) => setFilter(c.key, e.target.value)} />
                    ) : c.filter ? (
                      <select className="x-table-filter" aria-label={l.filter(nameOf(c))} value={value} data-on={value ? "" : undefined} onChange={(e) => setFilter(c.key, e.target.value)}>
                        <option value="">{l.filterAll}</option>
                        {c.filter.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ) : null}
        </thead>
        <tbody role={role("rowgroup")}>
          {loading && !rows.length ? (
            <tr role={role("row")}>
              <td role={role("cell")} className="x-table-empty" colSpan={colSpan}>
                <Spinner size="md" label={l.loading} />
              </td>
            </tr>
          ) : !rows.length ? (
            <tr role={role("row")}>
              <td role={role("cell")} className="x-table-empty" colSpan={colSpan}>
                {empty}
              </td>
            </tr>
          ) : (
            shown.map((row, index) => {
              const k = rowKey(row);
              const isSel = selectable ? selected.has(k) : undefined;
              return (
                <tr
                  key={k}
                  role={role("row")}
                  aria-selected={isSel ? true : undefined}
                  aria-current={current === k ? true : undefined}
                  data-selected={isSel ? "" : undefined}
                  data-clickable={onCurrentChange ? "" : undefined}
                  onClick={onCurrentChange ? (e) => (isRowClick(e) ? onCurrentChange(k) : undefined) : undefined}
                  {...reorder?.rowAttrs(row, index)}
                >
                  {reorder ? (
                    <td role={role("cell")} className="x-table-handle-cell" data-width="min">
                      {reorder.handle(row, index)}
                    </td>
                  ) : null}
                  {selectable ? (
                    <td role={role("cell")} className="x-table-check" data-width="min">
                      <Checkbox aria-label={l.selectRow(rowLabel ? rowLabel(row) : k)} checked={Boolean(isSel)} onChange={() => toggleRow(k)} />
                    </td>
                  ) : null}
                  {columns.map((c) => (
                    <td key={c.key} className={cx(c.mono && "ws-mono")} {...cellAttrs(c)} role={role("cell")} data-label={labelOf(c)}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      {reorder?.live}
    </div>
  );
}

function ReorderableTable<Row>(props: DataTableProps<Row>): JSX.Element {
  const { rows, rowKey, rowLabel, sort, loading, onReorder, labels } = props;
  const l = { ...DEFAULT_LABELS, ...labels };
  const [liftState, setLift] = useState<ReorderKeyState>(null);
  const [drag, setDrag] = useState<{ from: number; slot: number } | null>(null);
  const [message, setMessage] = useState("");
  const mids = useRef<number[]>([]);
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const total = rows.length;
  const disabled = Boolean(sort) || Boolean(loading) || total < 2;
  // A lift is dropped silently if the rows change under it.
  const lift = liftState && liftState.from < total && liftState.at < total && !disabled ? liftState : null;
  const shown = lift ? moveItem(rows, lift.from, lift.at) : rows;
  const liftedKey = lift ? rowKey(rows[lift.from]!) : null;
  const nameOf = (row: Row): string => (rowLabel ? rowLabel(row) : rowKey(row));

  // Moving a row moves its DOM node, which can drop focus; put it back on the lifted handle.
  useEffect(() => {
    if (liftedKey != null) handles.current.get(liftedKey)?.focus();
  }, [liftedKey, lift?.at]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const step = reorderKeyStep(lift, e.key, index, total);
    if (!step.handled) return;
    e.preventDefault();
    setLift(step.state);
    const ev = step.event;
    if (!ev) return;
    if (ev.type === "lift") setMessage(l.lifted(nameOf(rows[ev.from]!)));
    else if (ev.type === "move") setMessage(l.moved(ev.to + 1, total));
    else if (ev.type === "drop") {
      setMessage(l.dropped(ev.to + 1, total));
      if (ev.to !== ev.from) onReorder?.(ev.from, ev.to);
    } else setMessage(l.cancelled);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, index: number): void => {
    if (disabled || lift || e.button !== 0) return;
    const body = e.currentTarget.closest("tbody");
    if (!body) return;
    mids.current = Array.from(body.rows).map((r) => {
      const b = r.getBoundingClientRect();
      return b.top + b.height / 2;
    });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    setDrag({ from: index, slot: index });
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>): void => {
    if (!drag) return;
    const slot = reorderSlot(e.clientY, mids.current);
    if (slot !== drag.slot) setDrag({ from: drag.from, slot });
  };
  const onPointerUp = (): void => {
    if (!drag) return;
    const to = slotToIndex(drag.from, drag.slot);
    setDrag(null);
    if (to === drag.from) return;
    setMessage(l.dropped(to + 1, total));
    onReorder?.(drag.from, to);
  };

  const dragTo = drag ? slotToIndex(drag.from, drag.slot) : null;
  const dropMark = (index: number): string | undefined => {
    if (!drag || dragTo === drag.from) return undefined;
    if (drag.slot < total) return index === drag.slot ? "before" : undefined;
    return index === total - 1 ? "after" : undefined;
  };

  return renderTable(props, {
    rows: shown,
    rowAttrs: (row, index) => ({
      "data-lifted": lift && rowKey(row) === liftedKey ? "" : undefined,
      "data-dragging": drag && index === drag.from ? "" : undefined,
      "data-drop": dropMark(index),
    }),
    handle: (row, index) => {
      const k = rowKey(row);
      return (
        <button
          type="button"
          className="x-table-handle"
          ref={(el) => {
            if (el) handles.current.set(k, el);
            else handles.current.delete(k);
          }}
          aria-label={l.reorderHandle(nameOf(row))}
          disabled={disabled}
          onKeyDown={(e) => onKeyDown(e, index)}
          onBlur={(e) => {
            if (lift && e.relatedTarget) {
              setLift(null);
              setMessage(l.cancelled);
            }
          }}
          onPointerDown={(e) => onPointerDown(e, index)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDrag(null)}
        >
          <Icon name="grip" size={16} />
        </button>
      );
    },
    live: (
      <div className="x-sr-only" role="status" aria-live="polite">
        {message}
      </div>
    ),
  });
}
