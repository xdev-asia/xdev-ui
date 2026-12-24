import { describe, expect, it } from "vitest";
import { matchRoute, pathTo } from "./router";
import { closeTab, withTab } from "./shell/tabs";

const go = (path: string) => matchRoute(`#${path}`);

describe("routes", () => {
  it("opens the worklist by default and keeps a ticket in the address", () => {
    expect(matchRoute("")).toEqual({ screen: "worklist", ticket: "", path: "/worklist" });
    expect(go("/record/T-1002")).toEqual({ screen: "record", ticket: "T-1002", path: pathTo("record", "T-1002") });
  });
  it("does not guess: unknown addresses are not found", () => {
    for (const p of ["/nowhere", "/worklist/T-1", "/record/T-1/more", "/approvals/x"]) expect(go(p).screen, p).toBe("not-found");
  });
});

describe("function tabs", () => {
  it("opens one tab per screen and ticket, and keeps the array when nothing changes", () => {
    const one = withTab(["/worklist"], go("/record/T-1"));
    expect(one).toEqual(["/worklist", "/record/T-1"]);
    expect(withTab(one, go("/record/T-1"))).toBe(one);
    expect(withTab(one, go("/nowhere"))).toBe(one);
  });
  it("uses up the empty tab a ticket was opened from", () => {
    expect(withTab(["/worklist", "/record", "/approvals"], go("/record/T-1"))).toEqual(["/worklist", "/record/T-1", "/approvals"]);
  });
  it("shows the tab before the one that closed", () => {
    expect(closeTab(["/worklist", "/record/T-1", "/approvals"], "/record/T-1")).toEqual({ tabs: ["/worklist", "/approvals"], show: "/worklist" });
    expect(closeTab(["/worklist", "/record/T-1", "/approvals"], "/approvals").show).toBe("/record/T-1");
  });
});
