import type { KeyboardEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useEffect: () => {}, useRef: (v: unknown) => ({ current: v }) }));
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
