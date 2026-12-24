import { pathTo, type Route } from "../router";

/**
 * Pure: the open tabs once `route` is in view. Opening a ticket from an empty record or payment tab uses that tab up.
 * The same array comes back when nothing changes.
 */
export function withTab(tabs: string[], route: Route): string[] {
  if (route.screen === "not-found" || tabs.includes(route.path)) return tabs;
  const empty = route.ticket ? tabs.indexOf(pathTo(route.screen)) : -1;
  return empty < 0 ? [...tabs, route.path] : tabs.map((p, i) => (i === empty ? route.path : p));
}

/** Pure: the tabs left after closing one, and the tab to show in its place: the one before it. */
export function closeTab(tabs: string[], path: string): { tabs: string[]; show: string } {
  const at = tabs.indexOf(path);
  const left = tabs.filter((p) => p !== path);
  return { tabs: left, show: left[Math.max(0, at - 1)] ?? pathTo("worklist") };
}
