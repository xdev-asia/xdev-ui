/**
 * Ref callback of the active row. Stable, so it fires only when the active row changes and keeps it inside the scrolled
 * list. It scrolls that list only: `scrollIntoView` would also scroll the page, so a palette rendered inline (a docs
 * preview) would pull the page down to it on load. A sticky first child (the header of a list drawn as a table) covers
 * the top of the list, so a row stops under it.
 */
export function reveal(el: HTMLElement | null): void {
  if (!el) return;
  let box = el.parentElement;
  while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement;
  if (!box || box === document.scrollingElement || box === document.body || box === document.documentElement) return;
  const row = el.getBoundingClientRect();
  const view = box.getBoundingClientRect();
  const head = box.firstElementChild;
  const top = view.top + (head && head !== el && getComputedStyle(head).position === "sticky" ? head.getBoundingClientRect().height : 0);
  if (row.top < top) box.scrollTop -= top - row.top;
  else if (row.bottom > view.bottom) box.scrollTop += row.bottom - view.bottom;
}
