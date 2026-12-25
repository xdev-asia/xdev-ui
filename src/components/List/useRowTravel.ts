import { useLayoutEffect, useRef, type RefObject } from "react";
import { travel, type RowPlaces } from "../../internal/travel";

/**
 * Lets the children of `list` travel to their new place (180ms) when one is added, removed or moved, and fades a new one
 * in. A removed row is gone at once. A second change turns the rows round from where they are. Call it in the component
 * that holds the rows, and give each row a stable `key`. Nothing moves under reduced motion or above 100 rows.
 */
export function useRowTravel(list: RefObject<HTMLElement | null>): void {
  const places = useRef<RowPlaces | undefined>(undefined);
  useLayoutEffect(() => {
    places.current = list.current ? travel(list.current, places.current) : undefined;
  });
}
