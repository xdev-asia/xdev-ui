import { afterEach, describe, expect, it, vi } from "vitest";
import { revealBy, scrollFade, scrollFadeRef } from "./scroll-fade";

const box = { scrollLeft: 0, scrollWidth: 300, clientWidth: 100, overflowX: "auto" };

describe("scrollFade", () => {
  it("names the sides that hide more content", () => {
    expect(scrollFade(box)).toBe("end");
    expect(scrollFade({ ...box, scrollLeft: 100 })).toBe("both");
    expect(scrollFade({ ...box, scrollLeft: 200 })).toBe("start");
  });
  it("reads right-to-left rows, where scrollLeft runs negative", () => {
    expect(scrollFade({ ...box, scrollLeft: -200 })).toBe("start");
    expect(scrollFade({ ...box, scrollLeft: -100 })).toBe("both");
  });
  it("is undefined when the row fits or does not scroll", () => {
    expect(scrollFade({ ...box, scrollWidth: 100 })).toBeUndefined();
    expect(scrollFade({ ...box, scrollWidth: 101 })).toBeUndefined();
    expect(scrollFade({ ...box, overflowX: "visible" })).toBeUndefined();
  });
});

describe("scrollFadeRef", () => {
  afterEach(() => vi.unstubAllGlobals());
  function fakeRow() {
    const listeners = new Map<string, () => void>();
    const el = {
      ...box,
      children: [{ matches: () => false }, { matches: () => false }],
      dataset: {} as Record<string, string | undefined>,
      addEventListener: vi.fn((t: string, fn: () => void) => listeners.set(t, fn)),
      removeEventListener: vi.fn((t: string) => listeners.delete(t)),
    };
    return { el, listeners };
  }
  it("sets data-scroll-fade now, on scroll and on resize, and cleans up", () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    let resized = (): void => {};
    vi.stubGlobal("getComputedStyle", () => ({ overflowX: "auto" }));
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          resized = cb;
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    const { el, listeners } = fakeRow();
    const cleanup = scrollFadeRef(el as unknown as HTMLElement);
    expect(el.dataset.scrollFade).toBe("end");
    el.scrollLeft = 200;
    listeners.get("scroll")?.();
    expect(el.dataset.scrollFade).toBe("start");
    el.scrollWidth = 100;
    resized();
    expect(el.dataset.scrollFade).toBeUndefined();
    expect(observe).toHaveBeenCalledTimes(3);
    cleanup?.();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(listeners.has("scroll")).toBe(false);
  });
  it("ignores null and works without ResizeObserver", () => {
    expect(scrollFadeRef(null)).toBeUndefined();
    vi.stubGlobal("getComputedStyle", () => ({ overflowX: "auto" }));
    vi.stubGlobal("ResizeObserver", undefined);
    const resize = new Map<string, () => void>();
    vi.stubGlobal("window", { addEventListener: (t: string, fn: () => void) => resize.set(t, fn), removeEventListener: (t: string) => resize.delete(t) });
    const { el } = fakeRow();
    const cleanup = scrollFadeRef(el as unknown as HTMLElement);
    el.scrollLeft = 100;
    resize.get("resize")?.();
    expect(el.dataset.scrollFade).toBe("both");
    cleanup?.();
    expect(resize.has("resize")).toBe(false);
  });
});

describe("revealBy", () => {
  const row = { left: 100, right: 400 };
  it("is 0 while the item is whole and clear of the faded edges", () => {
    expect(revealBy(row, { left: 124, right: 376 })).toBe(0);
  });
  it("is the shortest way to there from either side", () => {
    expect(revealBy(row, { left: 500, right: 580 })).toBe(204);
    expect(revealBy(row, { left: 390, right: 470 })).toBe(94);
    expect(revealBy(row, { left: -20, right: 60 })).toBe(-144);
    expect(revealBy(row, { left: 110, right: 190 })).toBe(-14);
  });
  it("starts an item wider than the row at its left edge", () => {
    expect(revealBy(row, { left: 500, right: 900 })).toBe(376);
  });
});

describe("scrollFadeRef, the selected item", () => {
  afterEach(() => vi.unstubAllGlobals());
  /** Items of 100px in a row 200px wide that starts at x=0; `selected` is the index of the current one. */
  function mount(selected: number, count = 8) {
    let resized = (): void => {};
    let mutated = (_: { type: string; target?: unknown }[]): void => {};
    const watched = vi.fn();
    vi.stubGlobal("getComputedStyle", () => ({ overflowX: "auto" }));
    vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { resized = cb; } observe() {} disconnect() {} });
    vi.stubGlobal("MutationObserver", class { constructor(cb: typeof mutated) { mutated = cb; } observe = watched; disconnect() {} });
    const state = { selected };
    const el = {
      left: 0,
      get scrollLeft() { return this.left; },
      set scrollLeft(v: number) { this.left = Math.min(Math.max(v, 0), this.scrollWidth - this.clientWidth); },
      scrollWidth: count * 100,
      clientWidth: 200,
      dataset: {} as Record<string, string | undefined>,
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { left: 0, right: this.clientWidth }; },
      children: [] as unknown[],
    };
    el.children = Array.from({ length: count }, (_, i) => ({
      matches: (q: string) => q.includes("aria-selected") && q.includes("aria-pressed") && i === state.selected,
      getBoundingClientRect: () => ({ left: i * 100 - el.left, right: i * 100 + 100 - el.left }),
    }));
    const cleanup = scrollFadeRef(el as unknown as HTMLElement);
    return { el, state, watched, cleanup, resize: () => resized(), select: (i: number) => { state.selected = i; mutated([{ type: "attributes" }]); }, mutate: (target: unknown) => mutated([{ type: "childList", target }]) };
  }
  it("is in view when the row mounts, and the fade says so", () => {
    const { el } = mount(5);
    expect(el.scrollLeft).toBe(424); // 500…600 on the right, 24px from the edge
    expect(el.dataset.scrollFade).toBe("both");
    expect(mount(0).el.scrollLeft).toBe(0);
    expect(mount(7).el.scrollLeft).toBe(600);
  });
  it("comes into view when the selection moves, by keyboard or by the app", () => {
    const { el, select, watched } = mount(0);
    expect(watched.mock.calls[0]?.[1]).toMatchObject({ attributeFilter: ["aria-selected", "aria-pressed"], subtree: true });
    select(3);
    expect(el.scrollLeft).toBe(224);
    select(1);
    expect(el.scrollLeft).toBe(76);
  });
  it("comes into view when the items arrive after the row, not when a badge appears in one", () => {
    const { el, state, mutate } = mount(0);
    state.selected = 4;
    mutate({});
    expect(el.scrollLeft).toBe(0);
    mutate(el);
    expect(el.scrollLeft).toBe(324);
  });
  it("stays in view when the row or a label changes size, but does not undo the user's own scrolling", () => {
    const { el, resize } = mount(5);
    el.clientWidth = 300;
    resize();
    expect(el.scrollLeft).toBe(424);
    el.clientWidth = 150;
    resize();
    expect(el.scrollLeft).toBe(474);
    el.scrollLeft = 0; // the user looks at the first items
    resize(); // a badge grew
    expect(el.scrollLeft).toBe(0);
    el.clientWidth = 200; // the window turned
    resize();
    expect(el.scrollLeft).toBe(424);
  });
});
