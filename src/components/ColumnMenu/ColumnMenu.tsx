import { useState, type JSX } from "react";
import { cx } from "../../internal/cx";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { Popover } from "../Popover/Popover";

export interface ColumnMenuItem {
  /** The `DataTable` column key. */
  key: string;
  label: string;
  /** Always shown: the checkbox is on and locked. For the columns that say whose row it is. */
  required?: boolean;
}

export interface ColumnMenuLabels {
  /** Text of the button, and the name of the list. */
  columns: string;
  /** Added to the button while columns are hidden: "2 hidden". */
  hidden: (count: number) => string;
  /** Puts back the hidden columns and the widths. */
  reset: string;
}

const DEFAULT_LABELS: ColumnMenuLabels = { columns: "Columns", hidden: (n) => `${n} hidden`, reset: "Reset columns" };

export interface ColumnMenuProps {
  columns: ColumnMenuItem[];
  hidden: ReadonlySet<string>;
  onHiddenChange: (next: Set<string>) => void;
  /** Shows "Reset columns". Clear the hidden columns and the widths here. */
  onReset?: () => void;
  size?: "sm" | "md";
  placement?: "bottom-start" | "bottom-end";
  /** Open on first render (previews). */
  defaultOpen?: boolean;
  /** Render the list into `document.body` (default true). */
  portal?: boolean;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<ColumnMenuLabels>;
  className?: string;
}

/** A button that shows and hides the columns of a `DataTable`, and says how many are hidden. */
export function ColumnMenu({ columns, hidden, onHiddenChange, onReset, size = "md", placement = "bottom-end", defaultOpen = false, portal = true, labels, className }: ColumnMenuProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [open, setOpen] = useState(defaultOpen);
  const count = columns.filter((c) => !c.required && hidden.has(c.key)).length;
  const toggle = (key: string): void => {
    const next = new Set(hidden);
    if (!next.delete(key)) next.add(key);
    onHiddenChange(next);
  };
  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      placement={placement}
      label={l.columns}
      portal={portal}
      className={cx("x-column-menu", className)}
      trigger={(t) => (
        <Button variant="secondary" size={size} icon="sliders" onClick={() => setOpen(!open)} {...t}>
          {count ? `${l.columns}, ${l.hidden(count)}` : l.columns}
        </Button>
      )}
    >
      <ul className="x-column-menu-list">
        {columns.map((c) => (
          <li key={c.key}>
            <Checkbox label={c.label} checked={c.required || !hidden.has(c.key)} disabled={c.required} onChange={() => toggle(c.key)} />
          </li>
        ))}
      </ul>
      {onReset ? (
        <div className="x-column-menu-foot">
          <Button variant="ghost" size="sm" onClick={onReset}>
            {l.reset}
          </Button>
        </div>
      ) : null}
    </Popover>
  );
}
