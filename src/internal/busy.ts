import type { SyntheticEvent } from "react";

/**
 * Click handler of a busy button. It stands in for `disabled`, which drops the focus to the body for good: no handler
 * of the caller, no submit (the browser also clicks the submit button for Enter in a field) and no click on a parent.
 */
export function swallowClick(e: SyntheticEvent): void {
  e.preventDefault();
  e.stopPropagation();
}
