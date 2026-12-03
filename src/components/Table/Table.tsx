import type { HTMLAttributes, JSX, ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cx } from "../../internal/cx";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  children: ReactNode;
  /** Visually hidden `<caption>` that names the table; or pass `aria-label`. */
  caption?: ReactNode;
  /** Drops the frame (border, radius, background) when the table already sits in a Card, a Dialog or a panel. */
  bare?: boolean;
  /** Class of the scrolling frame `.x-table-wrap`; `className` goes on the `table`. */
  wrapClassName?: string;
}

/** Hand-written table on the DataTable frame, for rows `DataTable` cannot express: `colSpan`, expandable detail rows, row headers, cells you build. */
export function Table({ children, caption, bare, wrapClassName, className, ...rest }: TableProps): JSX.Element {
  return (
    <div className={cx("x-table-wrap", wrapClassName)} data-bare={bare ? "" : undefined}>
      <table {...rest} className={cx("x-table", className)}>
        {caption != null ? <caption className="x-sr-only">{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export function Thead(props: HTMLAttributes<HTMLTableSectionElement>): JSX.Element {
  return <thead {...props} />;
}

export function Tbody(props: HTMLAttributes<HTMLTableSectionElement>): JSX.Element {
  return <tbody {...props} />;
}

export interface TrProps extends HTMLAttributes<HTMLTableRowElement> {
  /** The row is picked (a selection, the open detail row): the DataTable selected tint. */
  selected?: boolean;
}

export function Tr({ selected, ...rest }: TrProps): JSX.Element {
  return <tr {...rest} data-selected={selected ? "" : undefined} />;
}

/** What `Th` and `Td` add to their HTML attributes; the same switches as a `DataTableColumn`. */
export interface TableCellOptions {
  /** "end" for numbers and row actions. Default "start". */
  align?: "start" | "end";
  /** "min" shrinks the column to its content (a checkbox, row actions). Default "auto". */
  width?: "auto" | "min";
  /** Set the cell in the mono face (ids, keys, paths). */
  mono?: boolean;
}

function cellAttrs({ align, width, mono }: TableCellOptions, className: string | undefined) {
  return {
    className: cx(mono && "ws-mono", className) || undefined,
    "data-align": align === "end" ? "end" : undefined,
    "data-width": width === "min" ? "min" : undefined,
  };
}

export interface ThProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align" | "width">, TableCellOptions {}

/** Header cell. In `Thead` it heads a column; pass `scope="row"` for a row header in `Tbody`. */
export function Th({ align, width, mono, className, ...rest }: ThProps): JSX.Element {
  return <th {...rest} {...cellAttrs({ align, width, mono }, className)} />;
}

export interface TdProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align" | "width">, TableCellOptions {}

export function Td({ align, width, mono, className, ...rest }: TdProps): JSX.Element {
  return <td {...rest} {...cellAttrs({ align, width, mono }, className)} />;
}
