import { useEffect, useRef, useState, type JSX, type KeyboardEvent, type PointerEvent } from "react";
import { resizeKey } from "../../internal/keys";
import { clampWidth, COLUMN_MAX, COLUMN_MIN, resizeColumn, type TableWidths } from "./table-widths";

interface ColumnResizerProps {
  columnKey: string;
  label: string;
  widths: TableWidths;
  onWidthsChange: (next: Record<string, number>) => void;
}

/** Widths on screen of every column of the table that holds `el`. */
function measure(el: HTMLElement): Record<string, number> {
  const out: Record<string, number> = {};
  for (const th of el.closest("tr")?.querySelectorAll<HTMLElement>("th[data-col]") ?? []) out[th.dataset.col!] = Math.ceil(th.getBoundingClientRect().width); // up, or the longest value would wrap
  return out;
}

/** Width at which no value of the column wraps. Reads copies of the cells, so nothing on screen moves. */
function fitWidth(el: HTMLElement): number {
  const th = el.closest("th");
  const table = el.closest("table");
  if (!th || !table) return COLUMN_MIN;
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;width:max-content";
  table.parentElement!.append(probe);
  let widest = 0;
  for (const cell of [th, ...Array.from(table.tBodies[0]?.rows ?? [], (r) => r.cells[th.cellIndex])]) {
    if (!cell || cell.colSpan > 1) continue;
    const s = getComputedStyle(cell);
    probe.style.font = s.font;
    probe.replaceChildren(...Array.from(cell.cloneNode(true).childNodes));
    widest = Math.max(widest, probe.offsetWidth + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + 1);
  }
  probe.remove();
  return Math.ceil(widest);
}

/** The edge of a header cell: drag it, press the arrow keys, or click it to fit the column to its longest value. */
export function ColumnResizer({ columnKey, label, widths, onWidthsChange }: ColumnResizerProps): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; from: number; sign: number; all: Record<string, number>; moved: boolean } | null>(null);
  const [seen, setSeen] = useState(COLUMN_MIN);
  const set = widths[columnKey];
  useEffect(() => {
    if (set === undefined) setSeen(clampWidth(ref.current?.closest("th")?.offsetWidth ?? COLUMN_MIN));
  }, [set]);
  const rtl = (el: HTMLElement): boolean => getComputedStyle(el).direction === "rtl";
  const change = (el: HTMLElement, px: number, all = measure(el)): void => onWidthsChange(resizeColumn(widths, all, columnKey, px));

  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>): void => {
    const el = e.currentTarget;
    if (e.key === "Enter") {
      e.preventDefault();
      return change(el, fitWidth(el));
    }
    const now = set ?? clampWidth(el.closest("th")?.offsetWidth ?? COLUMN_MIN);
    const next = resizeKey(e.key, now, { min: COLUMN_MIN, max: COLUMN_MAX, step: 8, big: e.shiftKey, axis: "x", reverse: rtl(el) });
    if (next === null) return;
    e.preventDefault();
    change(el, next);
  };
  const onPointerDown = (e: PointerEvent<HTMLSpanElement>): void => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const all = measure(el);
    drag.current = { x: e.clientX, from: set ?? all[columnKey] ?? COLUMN_MIN, sign: rtl(el) ? -1 : 1, all, moved: false };
    el.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLSpanElement>): void => {
    const d = drag.current;
    if (!d) return;
    const by = (e.clientX - d.x) * d.sign;
    // A shaky click is still a click.
    if (!d.moved && Math.abs(by) < 4) return;
    d.moved = true;
    change(e.currentTarget, d.from + by, d.all);
  };
  const onPointerUp = (e: PointerEvent<HTMLSpanElement>): void => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) change(e.currentTarget, fitWidth(e.currentTarget), d.all);
  };

  return (
    <span
      ref={ref}
      className="x-table-resize"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={COLUMN_MIN}
      aria-valuemax={COLUMN_MAX}
      aria-valuenow={clampWidth(set ?? seen)}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
    />
  );
}
