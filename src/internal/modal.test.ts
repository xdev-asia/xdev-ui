import type { KeyboardEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const effects = vi.hoisted(() => [] as (() => void | (() => void))[]);
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useEffect: (fn: () => void) => void effects.push(fn), useRef: (v: unknown) => ({ current: v }) }));
const { useModal } = await import("./modal");

const el = (name: string) => ({ name, focus: vi.fn() });
type Handler = (e: KeyboardEvent<HTMLElement>) => void;

/** A layer with its controls and the handler it puts on its root. */
function layer(...controls: ReturnType<typeof el>[]) {
  const onEscape = vi.fn();
  const panel = { current: { querySelectorAll: () => controls } as unknown as HTMLElement };
  return { onEscape, onKeyDown: useModal(true, { current: null }, panel, onEscape) as Handler };
}

/** Presses a key in the first layer and lets the event bubble to the others, as React does through portals. */
function press(key: string, active: unknown, ...path: { onKeyDown: Handler }[]) {
  let stopped = false;
  const e = { key, shiftKey: false, preventDefault: vi.fn(), stopPropagation: () => void (stopped = true) };
  vi.stubGlobal("document", { activeElement: active });
  for (const l of path) if (!stopped) l.onKeyDown(e as unknown as KeyboardEvent<HTMLElement>);
  return e;
}

describe("useModal, a layer opened from inside another", () => {
  afterEach(() => vi.unstubAllGlobals());
  const [first, middle, last, behind] = [el("first"), el("middle"), el("last"), el("behind")];
  it("keeps Tab: the layer below would pull focus into the page it made inert", () => {
    const [inner, outer] = [layer(first, middle, last), layer(behind)];
    expect(press("Tab", middle, inner, outer).preventDefault).not.toHaveBeenCalled();
    expect(behind.focus).not.toHaveBeenCalled();
    press("Tab", last, inner, outer);
    expect(first.focus).toHaveBeenCalledOnce();
    expect(behind.focus).not.toHaveBeenCalled();
  });
  it("keeps Escape: one press closes one layer", () => {
    const [inner, outer] = [layer(first), layer(behind)];
    press("Escape", first, inner, outer);
    expect(inner.onEscape).toHaveBeenCalledOnce();
    expect(outer.onEscape).not.toHaveBeenCalled();
  });
  it("lets every other key through", () => {
    const outer = { onKeyDown: vi.fn() };
    press("ArrowDown", first, layer(first), outer);
    expect(outer.onKeyDown).toHaveBeenCalledOnce();
  });
});

describe("useModal, focus on open and close", () => {
  afterEach(() => vi.unstubAllGlobals());
  /** A page whose focus moves for real: `focus()` sets `document.activeElement`. */
  function page() {
    const doc = { activeElement: null as unknown };
    vi.stubGlobal("document", doc);
    const control = (name: string) => {
      const c = { name, focus: () => void (doc.activeElement = c) };
      return c;
    };
    const [opener, first, second] = [control("opener"), control("first"), control("second")];
    const panel = { querySelectorAll: () => [first, second], contains: (n: unknown) => n === first || n === second };
    const open = () => {
      effects.length = 0;
      useModal(true, { current: null }, { current: panel as unknown as HTMLElement }, () => {});
      return effects[0] as () => () => void;
    };
    opener.focus();
    return { doc, opener, first, second, open };
  }
  it("starts on the first control and gives the focus back to the opener", () => {
    const { doc, opener, first, open } = page();
    const close = open()();
    expect(doc.activeElement).toBe(first);
    close();
    expect(doc.activeElement).toBe(opener);
  });
  it("leaves the focus on a control with autoFocus, which has it before the effect runs, and still finds the opener", () => {
    const { doc, opener, second, open } = page();
    const effect = open();
    second.focus();
    const close = effect();
    expect(doc.activeElement).toBe(second);
    close();
    expect(doc.activeElement).toBe(opener);
  });
  it("puts it back on that control when React runs the effect twice (StrictMode)", () => {
    const { doc, opener, second, open } = page();
    const effect = open();
    second.focus();
    effect()();
    const close = effect();
    expect(doc.activeElement).toBe(second);
    close();
    expect(doc.activeElement).toBe(opener);
  });
});
