import { cloneElement, useEffect, useId, useState, type JSX, type ReactElement, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { tipTimer } from "./tip-timer";

export interface TooltipProps {
  /** Short text that describes the child. Plain text only; no links or buttons. With null there is no tip, and the child keeps its place in the tree (and its focus) when one comes or goes. */
  content: ReactNode;
  /** One focusable element (a button or link). It gets aria-describedby pointing at the tip. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Side of the child the tip appears on. Default "top". */
  placement?: "top" | "bottom";
  className?: string;
}

export function Tooltip({ content, children, placement = "top", className }: TooltipProps): JSX.Element {
  const tipId = `x-tip-${useId()}`;
  const [open, setOpen] = useState(false);
  const [timer] = useState(() => tipTimer(setOpen));
  useEffect(() => timer.dispose, [timer]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") timer.close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, timer]);

  const empty = content == null;
  const describedBy = cx(children.props["aria-describedby"], tipId);
  return (
    <span
      className="x-tooltip-anchor"
      onPointerDown={(e) => timer.press(e.pointerType === "touch", (e.target as Element).closest('[aria-disabled="true"]') !== null)}
      onMouseEnter={() => timer.enter()}
      onMouseLeave={() => timer.close()}
      onFocus={(e) => timer.focus(e.target.matches(":focus-visible"))}
      onBlur={() => timer.close()}
    >
      {empty ? children : cloneElement(children, { "aria-describedby": describedBy })}
      {empty ? null : <span className={cx("x-tooltip", className)} role="tooltip" id={tipId} data-placement={placement} data-open={open ? "" : undefined}>
        {content}
      </span>}
    </span>
  );
}
