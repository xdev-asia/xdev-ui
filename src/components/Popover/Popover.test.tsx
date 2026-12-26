import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const h = vi.hoisted(() => ({ client: false, refs: [] as { current: unknown }[] }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => ":p1:",
  useRef: (v: unknown) => {
    const r = { current: v };
    h.refs.push(r);
    return r;
  },
  useEffect: () => {},
  useLayoutEffect: () => {},
  useSyncExternalStore: (_s: unknown, client: () => boolean, server: () => boolean) => (h.client ? client() : server()),
}));
vi.mock("react-dom", () => ({ createPortal: (node: unknown, target: unknown) => createElement("x-portal", { target }, node as never) }));
const { Popover } = await import("./Popover");

describe("Popover", () => {
  it("passes ARIA props to a trigger function and renders the panel when open", () => {
    const html = renderToStaticMarkup(
      <Popover
        open
        onClose={() => {}}
        label="Notifications"
        placement="bottom-end"
        trigger={(p) => (
          <button type="button" {...p}>
            Bell
          </button>
        )}
      >
        <p>2 checks failed</p>
      </Popover>,
    );
    expect(html).toContain('<button type="button" aria-expanded="true" aria-controls="x-pop-:p1:" aria-haspopup="dialog">Bell</button>');
    expect(html).toContain('<div class="ws-menu-backdrop" aria-hidden="true"></div>');
    expect(html).toContain('id="x-pop-:p1:" class="x-popover" role="dialog" aria-label="Notifications" data-placement="bottom-end" tabindex="-1"');
  });
  it("renders only the anchor when closed", () => {
    const html = renderToStaticMarkup(
      <Popover open={false} onClose={() => {}} trigger={<span>anchor</span>}>
        body
      </Popover>,
    );
    expect(html).toBe('<span class="x-popover-anchor"><span>anchor</span></span>');
  });
  it("closes on an outside click", () => {
    const onClose = vi.fn();
    findAll(Popover({ open: true, onClose }), (e) => e.props.className === "ws-menu-backdrop")[0]!.props.onClick();
    expect(onClose).toHaveBeenCalled();
  });

  describe("inside a Dialog or Drawer, which hears the keys of the panel through React", () => {
    afterEach(() => vi.unstubAllGlobals());
    /** Presses a key with the focus on `active`; the panel holds `one` and `two`. */
    const press = (key: string, active: "panel" | "one" | "two" | "trigger", shiftKey = false) => {
      h.refs.length = 0;
      const onClose = vi.fn();
      const tree = Popover({ open: true, onClose }) as any;
      const nodes = { panel: { name: "panel" }, one: { name: "one" }, two: { name: "two" }, trigger: { name: "trigger" } };
      h.refs[1]!.current = { contains: (n: unknown) => n !== nodes.trigger, querySelectorAll: () => [nodes.one, nodes.two] };
      vi.stubGlobal("document", { activeElement: nodes[active] });
      const e = { key, shiftKey, target: nodes[active], preventDefault: vi.fn(), stopPropagation: vi.fn() };
      tree.props.onKeyDown(e);
      expect(e.preventDefault).not.toHaveBeenCalled();
      return { onClose, stopped: e.stopPropagation.mock.calls.length > 0 };
    };
    it("Escape closes the popover and goes no further, from the panel and from the trigger", () => {
      for (const from of ["panel", "two", "trigger"] as const) {
        const { onClose, stopped } = press("Escape", from);
        expect(onClose, from).toHaveBeenCalledOnce();
        expect(stopped, from).toBe(true);
      }
    });
    it("Tab between the controls of the panel is the browser's; out of the panel it is left to the layer below", () => {
      expect(press("Tab", "panel").stopped).toBe(true);
      expect(press("Tab", "one").stopped).toBe(true);
      expect(press("Tab", "two", true).stopped).toBe(true);
      expect(press("Tab", "two").stopped).toBe(false);
      expect(press("Tab", "one", true).stopped).toBe(false);
      expect(press("Tab", "trigger").stopped).toBe(false);
    });
    it("takes no other key, and none while it is closed", () => {
      expect(press("ArrowDown", "one")).toMatchObject({ stopped: false });
      expect((Popover({ open: false, onClose() {} }) as any).props.onKeyDown).toBeUndefined();
    });
  });

  describe("portal", () => {
    afterEach(() => {
      h.client = false;
      vi.unstubAllGlobals();
    });
    const mounted = () => {
      h.client = true;
      const body = { tag: "body" };
      vi.stubGlobal("document", { body });
      return body;
    };
    it("renders backdrop and panel into document.body once mounted; the trigger stays in place", () => {
      const body = mounted();
      const tree = Popover({ open: true, onClose() {}, trigger: <button type="button">t</button>, children: "x" });
      const [portal] = findAll(tree, (e) => e.type === "x-portal");
      expect(portal!.props.target).toBe(body);
      expect(findAll(portal, (e) => e.props.className === "x-popover")[0]!.props["data-portal"]).toBe("");
      expect(findAll(portal, (e) => e.props.className === "ws-menu-backdrop")).toHaveLength(1);
      expect(findAll(portal, (e) => e.type === "button")).toHaveLength(0);
    });
    it("portal={false} keeps the panel inline", () => {
      mounted();
      const tree = Popover({ open: true, onClose() {}, portal: false, children: "x" });
      expect(findAll(tree, (e) => e.type === "x-portal")).toHaveLength(0);
      expect(findAll(tree, (e) => e.props.className === "x-popover")[0]!.props["data-portal"]).toBeUndefined();
    });
    it("renders inline on the server, so SSR markup is unchanged", () => {
      expect(
        renderToStaticMarkup(
          <Popover open onClose={() => {}}>
            x
          </Popover>,
        ),
      ).not.toContain("data-portal");
    });
  });
});
