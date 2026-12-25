import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { focusFirst, focusableIn, inertOutside, openFocus, restoreFocus, trapTarget } from "./focus";

/**
 * Modal behaviour shared by Drawer and FormDialog (Dialog keeps its own copy): on mount the page outside `root`
 * becomes inert and focus moves into `panel`, unless a child took it with `autoFocus`; on unmount both are undone.
 * The returned handler, put on `root`, calls `onEscape` on Esc and keeps Tab inside `panel`. Both keys stop there:
 * React bubbles them to the layer this one was opened from, whose trap would move focus into the page this one made
 * inert. A change of `remount` (the root moved into a portal) runs the effect again on the new nodes.
 */
export function useModal(
  active: boolean,
  root: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  onEscape: () => void,
  remount?: unknown,
): ((e: KeyboardEvent<HTMLElement>) => void) | undefined {
  // Read during the first render: by the time an effect runs, a child with `autoFocus` has the focus, and giving it "back"
  // to that child on close would drop it to the body.
  const opener = useRef(typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null));
  const auto = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!active) return;
    const now = document.activeElement as HTMLElement | null;
    const trigger = panel.current?.contains(now) ? opener.current : now;
    const release = inertOutside(root.current);
    openFocus(panel.current, auto, () => focusFirst(panel.current));
    return () => {
      release();
      restoreFocus(trigger);
    };
  }, [active, remount]); // eslint-disable-line react-hooks/exhaustive-deps -- refs are stable
  if (!active) return undefined;
  return (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onEscape();
    } else if (e.key === "Tab") {
      e.stopPropagation();
      const target = trapTarget(focusableIn(panel.current), document.activeElement, e.shiftKey);
      if (target) {
        e.preventDefault();
        target.focus();
      }
    }
  };
}
