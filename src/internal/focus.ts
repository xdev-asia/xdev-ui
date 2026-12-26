/** Selector for elements that take part in the Tab order. */
export const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

interface FocusRoot {
  querySelectorAll: (selector: string) => ArrayLike<HTMLElement>;
  focus?: () => void;
  contains?: (other: Node | null) => boolean;
}

/** Tabbable descendants of `root`, in DOM order. */
export function focusableIn(root: FocusRoot | null | undefined): HTMLElement[] {
  // Only what can take focus now: a link inside a closed <details>, or anything with no layout box, cannot.
  return root ? Array.from(root.querySelectorAll(FOCUSABLE)).filter((el) => typeof el.getClientRects !== "function" || el.getClientRects().length > 0) : [];
}

/**
 * Moves focus to the first tabbable descendant, or to `root` itself when there is none. In the action row of a dialog on
 * a phone the primary button comes first (`data-reversed`): there it starts on the last one, Cancel, as on a wide screen.
 */
export function focusFirst(root: (FocusRoot & { focus: () => void }) | null | undefined): void {
  if (!root) return;
  const items = focusableIn(root);
  const row = items[0]?.closest?.("[data-reversed]");
  const start = row && root.contains?.(row) ? items.filter((el) => row.contains(el)).pop() : items[0];
  (start ?? root).focus();
}

/**
 * Focus for a layer that just opened. A control of `root` that already took it (`autoFocus`) keeps it; otherwise `start`
 * runs. `auto` remembers that control: React's StrictMode closes and opens every effect once, and closing gives the
 * focus back to the opener.
 */
export function openFocus(root: HTMLElement | null | undefined, auto: { current: HTMLElement | null }, start: () => void): void {
  const now = document.activeElement as HTMLElement | null;
  if (root?.contains(now)) auto.current = now;
  else if (auto.current && root?.contains(auto.current)) auto.current.focus();
  else start();
}

/**
 * Where Tab (or Shift+Tab with `shift`) should go to stay inside a trap.
 * Returns the element to focus, or null when the browser's default move is fine.
 */
export function trapTarget<T>(items: readonly T[], active: unknown, shift: boolean): T | null {
  if (items.length === 0) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const idx = items.indexOf(active as T);
  if (idx === -1) return (shift ? last : first) ?? null; // focus is on the container or outside
  if (shift && active === first) return last ?? null;
  if (!shift && active === last) return first ?? null;
  return null;
}

/** Focuses `trigger` if it can still take focus. */
export function restoreFocus(trigger: { focus?: () => void } | null | undefined): void {
  trigger?.focus?.();
}

type InertEl = { inert: boolean; tagName?: string; parentElement: InertEl | null; children: ArrayLike<unknown> };

/**
 * Sets `inert` on every sibling of `node` and of each ancestor up to the root,
 * so only `node` stays interactive. Returns a function that undoes it.
 */
export function inertOutside(node: HTMLElement | null | undefined): () => void {
  const changed: InertEl[] = [];
  let cur = (node as unknown as InertEl | null | undefined) ?? null;
  while (cur && cur.parentElement) {
    const parent: InertEl = cur.parentElement;
    for (const child of Array.from(parent.children)) {
      const sib = child as InertEl;
      if (sib === cur || sib.inert || sib.tagName === "SCRIPT") continue;
      sib.inert = true;
      changed.push(sib);
    }
    cur = parent;
  }
  return () => {
    for (const el of changed) el.inert = false;
  };
}

/** True when `el` is rendered (not display: none). Used to tell whether a responsive control is in effect. */
export function isShown(el: { offsetParent?: unknown; getClientRects?: () => { length: number } } | null | undefined): boolean {
  if (!el) return false;
  if (el.getClientRects) return el.getClientRects().length > 0;
  return el.offsetParent != null;
}
