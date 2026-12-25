import { Children, Fragment, isValidElement, useSyncExternalStore, type JSX, type ReactElement, type ReactNode } from "react";
import { Button } from "../Button/Button";

/** Below `--x-bp-sm`, where responsive.css stacks the row with its last button on top. */
const STACKED = "(max-width: 639.98px)";

function subscribe(onChange: () => void): () => void {
  const query = typeof window === "undefined" ? undefined : window.matchMedia?.(STACKED);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const isFragment = (node: ReactNode): node is ReactElement<{ children?: ReactNode }> => isValidElement(node) && node.type === Fragment;

/** True when every part draws one box. A component of the app may draw several buttons, in an order only it knows. */
function plain(node: ReactNode): boolean {
  return Children.toArray(node).every((c) => (isFragment(c) ? plain(c.props.children) : !isValidElement(c) || typeof c.type === "string" || c.type === Button));
}

/** The same nodes with the same keys in both directions, so a turned phone moves the buttons and does not remake them. */
function inOrder(node: ReactNode, reversed: boolean): ReactNode[] {
  const parts = Children.toArray(node).map((c) => (isFragment(c) ? <Fragment key={c.key}>{inOrder(c.props.children, reversed)}</Fragment> : c));
  return reversed ? parts.reverse() : parts;
}

/**
 * The action row of a dialog: Cancel first, the primary button last. On a phone the primary button is on top, and the
 * buttons are then written in that order too: Tab and a screen reader follow the markup, not a CSS `column-reverse`.
 */
export function DialogActions({ children }: { children?: ReactNode }): JSX.Element {
  const stacked = useSyncExternalStore(
    subscribe,
    () => typeof window !== "undefined" && Boolean(window.matchMedia?.(STACKED).matches),
    () => false,
  );
  const reversed = stacked && plain(children);
  return (
    <div className="dialog-actions" data-reversed={reversed ? "" : undefined}>
      {inOrder(children, reversed)}
    </div>
  );
}
