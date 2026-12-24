import { useSyncExternalStore } from "react";

export const SCREENS = ["worklist", "record", "billing", "approvals"] as const;
export type Screen = (typeof SCREENS)[number];

export interface Route {
  screen: Screen | "not-found";
  /** Ticket of a record or a payment; empty when none is open. */
  ticket: string;
  /** Also the id of the function tab: one tab per screen and ticket. */
  path: string;
}

/** Pure: turns a hash such as "#/record/T-1002" into a route. */
export function matchRoute(hash: string): Route {
  const path = `/${hash.replace(/^#/, "").split("?")[0]!.replace(/^\/+|\/+$/g, "")}`;
  if (path === "/") return { screen: "worklist", ticket: "", path: "/worklist" };
  const m = /^\/(worklist|approvals|record|billing)(?:\/([\w-]+))?$/.exec(path);
  if (!m || (m[2] && (m[1] === "worklist" || m[1] === "approvals"))) return { screen: "not-found", ticket: "", path };
  return { screen: m[1] as Screen, ticket: m[2] ?? "", path };
}

export const pathTo = (screen: Screen, ticket = ""): string => `/${screen}${ticket ? `/${ticket}` : ""}`;

export function navigate(path: string): void {
  if (typeof window !== "undefined") window.location.hash = path;
}

const subscribe = (cb: () => void): (() => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export function useRoute(): Route {
  return matchRoute(useSyncExternalStore(subscribe, () => window.location.hash, () => ""));
}
