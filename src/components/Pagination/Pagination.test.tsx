import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const h = vi.hoisted(() => ({ focused: false, setFocused: (_v: boolean): void => {} }));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useState: () => [h.focused, h.setFocused] }));
const { Pagination } = await import("./Pagination");

const noop = () => {};
const isStep = (e: { props: Record<string, unknown> }): boolean => typeof e.props.icon === "string";

describe("Pagination", () => {
  it("is a named nav with the range text", () => {
    const html = renderToStaticMarkup(<Pagination page={1} pageSize={20} total={57} onPageChange={noop} />);
    expect(html).toContain('<nav class="x-pagination" aria-label="Pagination">');
    expect(html).toContain("1–20 of 57");
  });
  it("shows the last partial page", () => {
    expect(renderToStaticMarkup(<Pagination page={3} pageSize={20} total={57} onPageChange={noop} />)).toContain("41–57 of 57");
  });
  it("shows 0 of 0 when empty", () => {
    expect(renderToStaticMarkup(<Pagination page={1} pageSize={20} total={0} onPageChange={noop} />)).toContain("0 of 0");
  });
  it("disables previous on the first page and next on the last", () => {
    const first = findAll(Pagination({ page: 1, pageSize: 20, total: 57, onPageChange: noop }), isStep);
    expect(first[0]!.props.disabled).toBe(true);
    expect(first[1]!.props.disabled).toBe(false);
    const last = findAll(Pagination({ page: 3, pageSize: 20, total: 57, onPageChange: noop }), isStep);
    expect(last[0]!.props.disabled).toBe(false);
    expect(last[1]!.props.disabled).toBe(true);
    const only = findAll(Pagination({ page: 1, pageSize: 20, total: 5, onPageChange: noop }), isStep);
    expect(only.every((b) => b.props.disabled)).toBe(true);
  });
  describe("a button that reaches the end while it has the focus", () => {
    beforeEach(() => void (h.setFocused = vi.fn()));
    afterEach(() => {
      h.focused = false;
      vi.unstubAllGlobals();
    });
    /** The `<button>` as it is rendered: 0 is previous, 1 is next. */
    const button = (which: 0 | 1, page: number, focused: boolean, onPageChange = noop as (page: number) => void) => {
      h.focused = focused;
      let el: any = findAll(Pagination({ page, pageSize: 20, total: 57, onPageChange }), isStep)[which];
      while (typeof el.type === "function") el = el.type(el.props);
      return el.props;
    };
    const click = () => ({ preventDefault: vi.fn(), stopPropagation: vi.fn() });

    it("keeps it, as `disabled` would drop it to the body, and turns no more pages", () => {
      for (const [which, page] of [[1, 3], [0, 1]] as const) {
        const onPageChange = vi.fn();
        const b = button(which, page, true, onPageChange);
        expect(b.disabled).toBeFalsy();
        expect(b["aria-disabled"]).toBe(true);
        b.onClick(click());
        expect(onPageChange).not.toHaveBeenCalled();
      }
    });
    it("is disabled without the focus, so Tab does not stop at it", () => {
      for (const [which, page] of [[1, 3], [0, 1]] as const) {
        expect(button(which, page, false).disabled).toBe(true);
        expect(button(which, page, false)["aria-disabled"]).toBeUndefined();
      }
      expect(button(1, 2, true)["aria-disabled"]).toBeUndefined();
    });
    it("lets go when the focus moves on, not when the person looks at another window", () => {
      const b = button(1, 3, true);
      const el = {};
      b.onFocus({ currentTarget: el });
      expect(h.setFocused).toHaveBeenLastCalledWith(true);
      vi.stubGlobal("document", { activeElement: el });
      b.onBlur({ currentTarget: el });
      expect(h.setFocused).toHaveBeenCalledOnce();
      vi.stubGlobal("document", { activeElement: {} });
      b.onBlur({ currentTarget: el });
      expect(h.setFocused).toHaveBeenLastCalledWith(false);
    });
  });
  it("calls onPageChange with the neighbouring page", () => {
    const onPageChange = vi.fn();
    const [prev, next] = findAll(Pagination({ page: 2, pageSize: 20, total: 57, onPageChange }), isStep);
    prev!.props.onClick();
    next!.props.onClick();
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });
  it("renders the page-size select only with options", () => {
    expect(renderToStaticMarkup(<Pagination page={1} pageSize={20} total={57} onPageChange={noop} />)).not.toContain("<select");
    const html = renderToStaticMarkup(<Pagination page={1} pageSize={20} total={57} onPageChange={noop} pageSizeOptions={[10, 20, 50]} onPageSizeChange={noop} />);
    expect(html).toContain("<select");
    expect(html).toContain('aria-label="Rows per page"');
    expect(html).toContain('<option value="20" selected="">20</option>');
  });
  it("cursor paging: no total, a page number and hasNext", () => {
    const html = renderToStaticMarkup(<Pagination page={3} pageSize={50} onPageChange={noop} labels={{ page: (p) => `Trang ${p}` }} />);
    expect(html).toContain(">Trang 3<");
    const buttons = findAll(Pagination({ page: 3, pageSize: 50, onPageChange: noop }), isStep);
    expect(buttons[0]!.props.disabled).toBe(false);
    expect(buttons[1]!.props.disabled).toBe(true);
    const more = findAll(Pagination({ page: 1, pageSize: 50, hasNext: true, onPageChange: noop }), isStep);
    expect(more[0]!.props.disabled).toBe(true);
    expect(more[1]!.props.disabled).toBe(false);
  });
});
