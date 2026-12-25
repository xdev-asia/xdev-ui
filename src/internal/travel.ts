import { FOLD_EASE, FOLD_MS } from "./fold";

/** Above this many rows nothing travels: it would cost a style read and an animation for each. */
export const TRAVEL_MAX = 100;
const ID = "x-travel";

/** Where each row stood after the last change, in order, and the width it was measured at. */
export interface RowPlaces {
  width: number;
  rows: Map<Element, { x: number; y: number }>;
}

/**
 * Lets the rows of a list travel to their new place after React has already put them there: FLIP, so nothing is laid
 * out per frame. `was` is what the last call returned. `offsetTop` ignores a transform, so a move that is still
 * running is added to the old place and the row turns round from where it is on screen. Only a change of the rows
 * themselves (added, removed, reordered) moves them: a resized window or a row that grew does not.
 */
export function travel(list: HTMLElement, was: RowPlaces | undefined): RowPlaces {
  const rows = Array.from(list.children) as HTMLElement[];
  const now: RowPlaces = { width: list.clientWidth, rows: new Map() };
  for (const row of rows) {
    const inside = row.offsetParent === list;
    now.rows.set(row, { x: row.offsetLeft - (inside ? 0 : list.offsetLeft), y: row.offsetTop - (inside ? 0 : list.offsetTop) });
  }
  if (!was || was.width !== now.width || rows.length > TRAVEL_MAX || typeof rows[0]?.animate !== "function") return now;
  const before = [...was.rows.keys()];
  if (before.length === rows.length && before.every((row, i) => row === rows[i])) return now;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return now;

  const moves: [HTMLElement, Keyframe][] = [];
  for (const row of rows) {
    const old = was.rows.get(row);
    const at = now.rows.get(row)!;
    if (!old) moves.push([row, { opacity: 0 }]);
    else if (old.x !== at.x || old.y !== at.y) {
      const shift = new DOMMatrixReadOnly(getComputedStyle(row).transform);
      moves.push([row, { transform: `translate(${old.x + shift.m41 - at.x}px, ${old.y + shift.m42 - at.y}px)` }]);
    }
  }
  for (const [row, from] of moves) {
    for (const run of row.getAnimations()) if (run.id === ID) run.cancel();
    row.animate([from, {}], { id: ID, duration: FOLD_MS, easing: FOLD_EASE });
  }
  return now;
}
