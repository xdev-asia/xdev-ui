import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FOLD_EASE, FOLD_MS } from "./fold";
import { TRAVEL_MAX, travel } from "./travel";

type Run = { id: string; cancel: ReturnType<typeof vi.fn> };
/** A row at `top` in a positioned list; `shift` is what a running move still adds. */
function row(top: number, shift = 0, runs: Run[] = []) {
  return { offsetTop: top, offsetLeft: 0, offsetParent: null as unknown, shift, getAnimations: () => runs, animate: vi.fn() };
}
type Row = ReturnType<typeof row>;
function list(rows: Row[], over: Partial<{ offsetTop: number; clientWidth: number; positioned: boolean }> = {}): HTMLElement {
  const el = { children: rows, offsetTop: over.offsetTop ?? 0, offsetLeft: 0, clientWidth: over.clientWidth ?? 300 };
  for (const r of rows) r.offsetParent = over.positioned === false ? null : el;
  return el as unknown as HTMLElement;
}
const from = (r: Row) => (r.animate.mock.calls[0]?.[0] as Keyframe[] | undefined)?.[0];

describe("travel", () => {
  let calm = false;
  beforeEach(() => {
    calm = false;
    vi.stubGlobal("window", { matchMedia: () => ({ matches: calm }) });
    vi.stubGlobal("getComputedStyle", (r: Row) => ({ transform: r.shift ? `y${r.shift}` : "none" }));
    vi.stubGlobal("DOMMatrixReadOnly", class { m41 = 0; m42: number; constructor(t: string) { this.m42 = t === "none" ? 0 : Number(t.slice(1)); } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("moves nothing the first time", () => {
    const a = row(0);
    travel(list([a]), undefined);
    expect(a.animate).not.toHaveBeenCalled();
  });
  it("lets the rows under a removed one travel from where they were", () => {
    const [a, b, c] = [row(0), row(40), row(80)];
    const was = travel(list([a, b, c]), undefined);
    c.offsetTop = 40;
    travel(list([a, c]), was);
    expect(a.animate).not.toHaveBeenCalled();
    expect(from(c)).toEqual({ transform: "translate(0px, 40px)" });
    expect(c.animate.mock.calls[0]![1]).toMatchObject({ duration: FOLD_MS, easing: FOLD_EASE });
  });
  it("starts from the place on screen when a move is interrupted, and stops only its own run", () => {
    const own = { id: "x-travel", cancel: vi.fn() };
    const other = { id: "", cancel: vi.fn() };
    const [a, b] = [row(0), row(40, 0, [own, other])];
    const was = travel(list([a, b]), undefined);
    b.offsetTop = 0;
    b.shift = 12;
    travel(list([b]), was);
    expect(from(b)).toEqual({ transform: "translate(0px, 52px)" });
    expect(own.cancel).toHaveBeenCalledOnce();
    expect(other.cancel).not.toHaveBeenCalled();
  });
  it("reads every row before it writes to one", () => {
    const order: string[] = [];
    const rows = [row(0), row(40), row(80)];
    const was = travel(list(rows), undefined);
    vi.stubGlobal("getComputedStyle", () => (order.push("read"), { transform: "none" }));
    for (const r of rows) { r.offsetTop += 40; r.animate = vi.fn(() => order.push("write")); }
    travel(list([row(0), ...rows]), was);
    expect(order.lastIndexOf("read")).toBeLessThan(order.indexOf("write"));
  });
  it("fades a new row in", () => {
    const [a, b] = [row(0), row(0)];
    const was = travel(list([a]), undefined);
    a.offsetTop = 40;
    travel(list([b, a]), was);
    expect(from(b)).toEqual({ opacity: 0 });
  });
  it("does not replay when the same rows only shifted: the window was resized, a row grew, the list moved", () => {
    const [a, b] = [row(0), row(40)];
    const was = travel(list([a, b]), undefined);
    b.offsetTop = 60;
    const now = travel(list([a, b]), was);
    expect(b.animate).not.toHaveBeenCalled();
    a.offsetTop = 0;
    b.offsetTop = 0;
    travel(list([b]), now);
    expect(from(b)).toEqual({ transform: "translate(0px, 60px)" }); // the new place was remembered
  });
  it("skips a change that comes together with a new width", () => {
    const [a, b] = [row(0), row(40)];
    const was = travel(list([a, b]), undefined);
    b.offsetTop = 0;
    travel(list([b], { clientWidth: 200 }), was);
    expect(b.animate).not.toHaveBeenCalled();
  });
  it("measures inside a list that is not positioned, so a banner above it moves nothing", () => {
    const [a, b] = [row(100), row(140)];
    const was = travel(list([a, b], { positioned: false, offsetTop: 100 }), undefined);
    b.offsetTop = 150;
    travel(list([b], { positioned: false, offsetTop: 150 }), was);
    expect(from(b)).toEqual({ transform: "translate(0px, 40px)" });
  });
  it("moves nothing under reduced motion, but still remembers the places", () => {
    const [a, b] = [row(0), row(40)];
    const was = travel(list([a, b]), undefined);
    calm = true;
    b.offsetTop = 0;
    const now = travel(list([b]), was);
    expect(b.animate).not.toHaveBeenCalled();
    calm = false;
    b.offsetTop = 40;
    travel(list([a, b]), now);
    expect(from(b)).toEqual({ transform: "translate(0px, -40px)" });
  });
  it("moves nothing in a long list", () => {
    const rows = Array.from({ length: TRAVEL_MAX + 1 }, (_, i) => row(i * 40));
    const was = travel(list(rows), undefined);
    rows.at(-1)!.offsetTop = 0;
    travel(list([rows.at(-1)!, ...rows.slice(0, -1)]), was);
    expect(rows.at(-1)!.animate).not.toHaveBeenCalled();
  });
});

describe("motion tokens", () => {
  const css = readFileSync(resolve(import.meta.dirname, "../styles/tokens.css"), "utf8");
  it("carry the values the scripts use", () => {
    expect(css).toContain(`--x-motion-panel: ${FOLD_MS}ms;`);
    expect(css).toContain(`--x-motion-ease: ${FOLD_EASE};`);
    expect(css).toContain("--x-motion-small: 120ms;");
    expect(css).toContain("--x-motion-mark: 1600ms;");
  });
  it("are used instead of the same numbers", () => {
    for (const f of ["overlays", "layout", "inputs", "navigation", "display"]) {
      const text = readFileSync(resolve(import.meta.dirname, `../styles/${f}.css`), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      const raw = [...text.matchAll(/(?:transition|animation)(?:-duration)?:[^;]*/g)].map((m) => m[0]).filter((d) => /\b(120ms|180ms|1600ms)|(?<![\d.])(0?\.12s|0?\.18s|1\.6s)/.test(d));
      expect(raw, f).toEqual([]);
    }
  });
});
