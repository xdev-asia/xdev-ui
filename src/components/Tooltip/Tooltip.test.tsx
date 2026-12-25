import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { TIP_DELAY } from "./tip-timer";

const setInner = vi.fn();
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => ":t1:",
  useState: (v: unknown) => [typeof v === "function" ? (v as () => unknown)() : v, setInner],
  useEffect: () => {},
}));
const { Tooltip } = await import("./Tooltip");

describe("Tooltip", () => {
  it("links the child to an always-present tooltip", () => {
    const html = renderToStaticMarkup(
      <Tooltip content="Open in editor">
        <button type="button" aria-describedby="other">Open</button>
      </Tooltip>,
    );
    expect(html).toContain('<button type="button" aria-describedby="other x-tip-:t1:">Open</button>');
    expect(html).toContain('<span class="x-tooltip" role="tooltip" id="x-tip-:t1:" data-placement="top">Open in editor</span>');
    expect(html).not.toContain("data-open");
  });
  it("opens at once on keyboard focus and after a wait on hover, closes on leave and blur", () => {
    vi.useFakeTimers();
    const root = Tooltip({ content: "Copy path", children: <button type="button">c</button> });
    const anchor = findAll(root, (e) => e.props.className === "x-tooltip-anchor")[0] ?? root;
    anchor.props.onMouseEnter();
    expect(setInner).not.toHaveBeenCalled();
    vi.advanceTimersByTime(TIP_DELAY);
    expect(setInner).toHaveBeenLastCalledWith(true);
    anchor.props.onMouseLeave();
    expect(setInner).toHaveBeenLastCalledWith(false);
    anchor.props.onFocus({ target: { matches: (q: string) => q === ":focus-visible" } });
    expect(setInner).toHaveBeenLastCalledWith(true);
    anchor.props.onBlur();
    expect(setInner).toHaveBeenLastCalledWith(false);
    expect(setInner).toHaveBeenCalledTimes(4);
    vi.useRealTimers();
  });
  it("a press on an unavailable control shows the reason", () => {
    setInner.mockClear();
    const root = Tooltip({ content: "Pick a ticket first", children: <button type="button" aria-disabled="true">c</button> });
    const at = (off: boolean) => ({ pointerType: "mouse", target: { closest: (q: string) => (off && q === '[aria-disabled="true"]' ? {} : null) } });
    root.props.onPointerDown(at(false));
    expect(setInner).not.toHaveBeenCalled();
    root.props.onPointerDown(at(true));
    expect(setInner).toHaveBeenLastCalledWith(true);
  });
});
