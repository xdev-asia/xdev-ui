import { useSyncExternalStore } from "react";
import type { Data } from "./model";
import { seed } from "./seed";

export { RuleError } from "./model";

// One store for every open tab: what one screen changes, the others show at once. A real portal keeps this on the
// server: then dialogs and commands are `busy` until it answers, and a refused change shows the latest state.
let data = seed();
const listeners = new Set<() => void>();
const subscribe = (cb: () => void): (() => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};

export function useData(): Data {
  return useSyncExternalStore(subscribe, () => data, () => data);
}

/** Runs a rule from model.ts. It throws a RuleError, and changes nothing, when the ticket has moved on. */
export function run(next: (data: Data) => Data): void {
  data = next(data);
  listeners.forEach((cb) => cb());
}
