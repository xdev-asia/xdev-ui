/**
 * A row that scrolls sideways (Segmented, Tabs). `data-scroll-fade` names the side or sides that hide more content, and
 * the CSS masks that edge; the selected item is kept in view. Pure of React: pass `scrollFadeRef` as the row's callback ref.
 */

export type ScrollFade = "start" | "end" | "both";

interface Metrics {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  overflowX: string;
}

/** Which sides hide content. Right-to-left rows report a negative scrollLeft, so the distance is its absolute value. */
export function scrollFade({ scrollLeft, scrollWidth, clientWidth, overflowX }: Metrics): ScrollFade | undefined {
  if (overflowX !== "auto" && overflowX !== "scroll") return undefined;
  const max = scrollWidth - clientWidth;
  if (max <= 1) return undefined;
  const pos = Math.abs(scrollLeft);
  const start = pos > 1;
  const end = pos < max - 1;
  return start && end ? "both" : start ? "start" : end ? "end" : undefined;
}

/** Width of the faded edge, `--x-space-6` in navigation.css. */
const EDGE = 24;
const SELECTED = '[aria-selected="true"], [aria-pressed="true"]';

/** How far the row must scroll, in px to the right, to show `item` whole and clear of the faded edges. */
export function revealBy(row: { left: number; right: number }, item: { left: number; right: number }): number {
  const left = row.left + EDGE;
  const right = row.right - EDGE;
  if (item.left < left || item.right - item.left > right - left) return item.left - left;
  return Math.max(0, item.right - right);
}

/**
 * Callback ref (React 19 cleanup): keeps `data-scroll-fade` current on scroll and resize, and scrolls the row to its
 * selected item on mount, when the selection moves and when the row changes width. It sets `scrollLeft` and does not
 * call `scrollIntoView`, which would scroll the page too.
 */
export function scrollFadeRef(el: HTMLElement | null): (() => void) | undefined {
  if (!el) return undefined;
  const hidden = (): ScrollFade | undefined => scrollFade({ scrollLeft: el.scrollLeft, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, overflowX: getComputedStyle(el).overflowX });
  const update = (): void => {
    const fade = hidden();
    if (fade) el.dataset.scrollFade = fade;
    else delete el.dataset.scrollFade;
  };
  let width = el.clientWidth;
  let left = el.scrollLeft;
  const show = (): void => {
    const item = hidden() && Array.from(el.children).find((child) => child.matches(SELECTED));
    if (item) el.scrollLeft += revealBy(el.getBoundingClientRect(), item.getBoundingClientRect());
    width = el.clientWidth;
    left = el.scrollLeft;
    update();
  };
  const resized = (): void => {
    // A label or badge that grows moves the selected item, but someone who scrolled away from it is left where they are.
    if (el.clientWidth !== width || el.scrollLeft === left) show();
    else update();
  };
  show();
  el.addEventListener("scroll", update, { passive: true });
  // Items that arrive later count as a move; a badge that appears inside one does not.
  const moved = typeof MutationObserver === "function" ? new MutationObserver((records) => records.some((r) => r.type === "attributes" || r.target === el) && show()) : null;
  moved?.observe(el, { subtree: true, childList: true, attributeFilter: ["aria-selected", "aria-pressed"] });
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resized) : null;
  if (ro) {
    // The row and its items: an item growing (a new badge, a translated label) changes the overflow too.
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
  } else window.addEventListener("resize", resized);
  return () => {
    el.removeEventListener("scroll", update);
    moved?.disconnect();
    if (ro) ro.disconnect();
    else window.removeEventListener("resize", resized);
  };
}
