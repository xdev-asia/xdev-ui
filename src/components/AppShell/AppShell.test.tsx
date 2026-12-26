import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const h = vi.hoisted(() => ({ effects: [] as Array<() => void | (() => void)>, layouts: [] as Array<() => void | (() => void)>, refs: [] as Array<{ current: any }> }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => "id",
  useEffect: (fn: () => void | (() => void)) => void h.effects.push(fn),
  useLayoutEffect: (fn: () => void | (() => void)) => void h.layouts.push(fn),
  useRef: (v: unknown) => {
    const r = { current: v };
    h.refs.push(r);
    return r;
  },
}));
const { AppShell } = await import("./AppShell");
const { Toast } = await import("../Toast/Toast");

const base = { nav: <nav aria-label="Main">nav</nav>, children: <p>Content</p> };

describe("AppShell", () => {
  it("has a skip link first, a header and a main target", () => {
    const html = renderToStaticMarkup(<AppShell {...base} brand="Acme" crumbs="Crumbs" actions="Acts" navFooter="Foot" />);
    expect(html.indexOf("x-skip-link")).toBeLessThan(html.indexOf("x-shell-side"));
    expect(html).toContain('<a class="x-skip-link" href="#main">Skip to content</a>');
    expect(html).toContain("<header");
    expect(html).toMatch(/<main[^>]*id="main"/);
    expect(html).toContain("Acme");
    expect(html).toContain("Foot");
  });
  it("draws the page as a sheet on a tinted ground only when asked", () => {
    expect(renderToStaticMarkup(<AppShell {...base} />)).not.toContain("data-frame");
    expect(renderToStaticMarkup(<AppShell {...base} frame="flush" />)).not.toContain("data-frame");
    expect(renderToStaticMarkup(<AppShell {...base} frame="sheet" />)).toContain('data-frame="sheet"');
  });
  it("uses mainId for the skip target", () => {
    const html = renderToStaticMarkup(<AppShell {...base} mainId="page" />);
    expect(html).toContain('href="#page"');
    expect(html).toMatch(/<main[^>]*id="page"/);
  });
  it("menu button reflects the drawer state", () => {
    const closed = renderToStaticMarkup(<AppShell {...base} navOpen={false} />);
    expect(closed).toContain('aria-label="Open navigation"');
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).not.toContain("x-shell-backdrop");
    const open = renderToStaticMarkup(<AppShell {...base} navOpen />);
    expect(open).toContain('aria-label="Close navigation"');
    expect(open).toContain('data-nav-open="true"');
    expect(open).toContain('class="x-shell-backdrop"');
  });
  it("toggles through onNavOpenChange; the backdrop closes", () => {
    const onNavOpenChange = vi.fn();
    const tree = AppShell({ ...base, navOpen: true, onNavOpenChange });
    findAll(tree, (e) => e.props.className === "x-shell-menu")[0]!.props.onClick();
    expect(onNavOpenChange).toHaveBeenLastCalledWith(false);
    findAll(tree, (e) => e.props.className === "x-shell-backdrop")[0]!.props.onClick();
    expect(onNavOpenChange).toHaveBeenCalledTimes(2);
  });
  it("folds the sidebar into a rail with a top-bar button only when the app owns the state", () => {
    expect(renderToStaticMarkup(<AppShell {...base} />)).not.toContain("x-shell-collapse");
    const onNavCollapsedChange = vi.fn();
    const html = renderToStaticMarkup(<AppShell {...base} navCollapsed onNavCollapsedChange={onNavCollapsedChange} labels={{ expandNav: "Mở rộng" }} />);
    expect(html).toContain("data-nav-collapsed");
    expect(html).toMatch(/class="[^"]*x-shell-collapse[^"]*"[^>]*aria-expanded="false"|aria-expanded="false"[^>]*x-shell-collapse/);
    expect(html).toContain('aria-label="Mở rộng"');
    const btn = findAll(AppShell({ ...base, navCollapsed: true, onNavCollapsedChange }), (e) => typeof e.props?.className === "string" && e.props.className.includes("x-shell-collapse"))[0];
    btn!.props.onClick();
    expect(onNavCollapsedChange).toHaveBeenCalledWith(false);
  });
  it("navHidden moves the brand into the top bar and drops the fold button; sideTheme themes the sidebar", () => {
    const html = renderToStaticMarkup(<AppShell {...base} brand="Acme" navHidden navCollapsed onNavCollapsedChange={() => {}} sideTheme="dark" />);
    expect(html).toContain("data-nav-hidden");
    expect(html).toContain('<div class="x-shell-top-brand">Acme</div>');
    expect(html).not.toContain("x-shell-collapse");
    expect(html).toMatch(/<aside[^>]*data-theme="dark"/);
    const side = renderToStaticMarkup(<AppShell {...base} brand="Acme" />);
    expect(side).not.toContain("x-shell-top-brand");
    expect(side).not.toMatch(/<aside[^>]*data-theme/);
  });
  it("chromeHidden marks the shell so the page fills the window", () => {
    expect(renderToStaticMarkup(<AppShell {...base} chromeHidden />)).toContain("data-chrome-hidden");
  });
  it("bottomNav renders under main inside the page column, and only when given", () => {
    const html = renderToStaticMarkup(<AppShell {...base} bottomNav={<nav aria-label="Tabs">tabs</nav>} />);
    expect(html).toContain('data-bottom-nav=""');
    expect(html.indexOf("</main>")).toBeLessThan(html.indexOf("x-shell-bottom"));
    const none = renderToStaticMarkup(<AppShell {...base} />);
    expect(none).not.toContain("x-shell-bottom");
    expect(none).not.toContain("data-bottom-nav");
  });
  it("renders toasts in the fixed region", () => {
    const html = renderToStaticMarkup(<AppShell {...base} toasts={<span>Saved</span>} />);
    expect(html).toContain('class="x-shell-toasts ws-toasts"');
    expect(html).toContain("Saved");
  });
  it("mounts the toast live regions before the first toast", () => {
    const html = renderToStaticMarkup(<AppShell {...base} />);
    expect(html).toContain('<div class="x-shell-toasts ws-toasts"><div class="x-toast-live" aria-live="assertive"></div><div class="x-toast-live" aria-live="polite"></div></div>');
  });
  it("announces Toasts through its regions: danger assertive, the rest polite, no nested roles", () => {
    const html = renderToStaticMarkup(
      <AppShell
        {...base}
        toasts={[
          <Toast key="a">Saved</Toast>,
          <Toast key="b" tone="danger">
            Push failed
          </Toast>,
        ]}
      />,
    );
    expect(html).toMatch(/aria-live="assertive"><div class="ws-toast" data-tone="danger">.*Push failed/);
    expect(html).toMatch(/aria-live="polite"><div class="ws-toast">.*Saved/);
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });
  it("skip link focuses main without changing location.hash", () => {
    const tree = AppShell({ ...base, mainId: "page" });
    const link = findAll(tree, (e) => e.props.className === "x-skip-link")[0]!;
    const main = { focus: vi.fn() };
    const getElementById = vi.fn(() => main);
    vi.stubGlobal("document", { getElementById });
    const preventDefault = vi.fn();
    try {
      link.props.onClick({ preventDefault });
    } finally {
      vi.unstubAllGlobals();
    }
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(getElementById).toHaveBeenCalledWith("page");
    expect(main.focus).toHaveBeenCalledOnce();
  });
  it("title renders in the top bar before the crumbs and makes the bar tall", () => {
    const html = renderToStaticMarkup(<AppShell {...base} title={<h1>Providers</h1>} crumbs="Crumbs" />);
    expect(html).toContain('<div class="x-shell-heading"><h1>Providers</h1></div>');
    expect(html.indexOf("x-shell-menu")).toBeLessThan(html.indexOf("x-shell-heading"));
    expect(html.indexOf("x-shell-heading")).toBeLessThan(html.indexOf("x-shell-crumbs"));
    expect(html).toContain('data-titled=""');
    const none = renderToStaticMarkup(<AppShell {...base} />);
    expect(none).not.toContain("x-shell-heading");
    expect(none).not.toContain("data-titled");
  });
  it("drawerBelow lg turns the sidebar into a drawer below 1024px; md is the default", () => {
    expect(renderToStaticMarkup(<AppShell {...base} drawerBelow="lg" />)).toContain('data-drawer="lg"');
    expect(renderToStaticMarkup(<AppShell {...base} />)).not.toContain("data-drawer");
    expect(renderToStaticMarkup(<AppShell {...base} drawerBelow="md" />)).not.toContain("data-drawer");
  });
  it("links the menu button to the drawer", () => {
    const html = renderToStaticMarkup(<AppShell {...base} navOpen />);
    const id = /<aside[^>]*id="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`aria-controls="${id}"`);
  });

  describe("drawer focus", () => {
    const listeners = new Map<string, (e: any) => void>();
    const first = { focus: vi.fn() };
    const last = { focus: vi.fn() };
    const open = (onNavOpenChange = vi.fn()) => {
      h.effects.length = 0;
      h.refs.length = 0;
      listeners.clear();
      AppShell({ ...base, navOpen: true, onNavOpenChange });
      const refs = h.refs; // in order: menu, side, backdrop, col, close
      const [menu, side, backdrop, col] = refs;
      menu!.current = { focus: vi.fn(), getClientRects: () => [{}] };
      side!.current = { focus: vi.fn(), querySelectorAll: () => [first, last], contains: () => false };
      backdrop!.current = { focus: vi.fn() };
      col!.current = { inert: false };
      vi.stubGlobal("document", {
        activeElement: null,
        addEventListener: (t: string, fn: (e: any) => void) => listeners.set(t, fn),
        removeEventListener: (t: string) => listeners.delete(t),
      });
      const cleanup = h.effects[0]!() as () => void;
      return { menu: menu!.current, backdrop: backdrop!.current, col: col!.current, cleanup, onNavOpenChange };
    };
    const done = () => vi.unstubAllGlobals();

    it("opening focuses the first drawer control and makes the page column inert", () => {
      first.focus.mockClear();
      const { col, cleanup } = open();
      try {
        expect(first.focus).toHaveBeenCalledOnce();
        expect(col.inert).toBe(true);
        cleanup();
        expect(col.inert).toBe(false);
      } finally {
        done();
      }
    });
    it("does nothing when the menu button is hidden (desktop width) or the drawer is closed", () => {
      h.effects.length = 0;
      h.refs.length = 0;
      AppShell({ ...base, navOpen: true });
      h.refs[0]!.current = { focus: vi.fn(), getClientRects: () => [] };
      h.refs[3]!.current = { inert: false };
      const cleanup = h.effects[0]!() as undefined | (() => void);
      expect(h.refs[3]!.current.inert).toBe(false);
      cleanup?.();
      expect(h.refs[0]!.current.focus).not.toHaveBeenCalled();
      h.effects.length = 0;
      AppShell({ ...base, navOpen: false });
      expect(h.effects[0]!()).toBeUndefined();
    });
    it("closing returns focus to the menu button and drops the listener", () => {
      const { menu, cleanup } = open();
      try {
        cleanup();
        expect(menu.focus).toHaveBeenCalledOnce();
        expect(listeners.has("keydown")).toBe(false);
      } finally {
        done();
      }
    });
    it("Escape anywhere in the document closes it", () => {
      const { onNavOpenChange } = open();
      try {
        listeners.get("keydown")!({ key: "a" });
        expect(onNavOpenChange).not.toHaveBeenCalled();
        listeners.get("keydown")!({ key: "Escape" });
        expect(onNavOpenChange).toHaveBeenCalledWith(false);
      } finally {
        done();
      }
    });
    it("Tab wraps between the backdrop and the last drawer control", () => {
      const { backdrop } = open();
      try {
        (document as any).activeElement = last;
        const e = { key: "Tab", shiftKey: false, preventDefault: vi.fn() };
        listeners.get("keydown")!(e);
        expect(e.preventDefault).toHaveBeenCalledOnce();
        expect(backdrop.focus).toHaveBeenCalledOnce();
        (document as any).activeElement = backdrop;
        const back = { key: "Tab", shiftKey: true, preventDefault: vi.fn() };
        listeners.get("keydown")!(back);
        expect(last.focus).toHaveBeenCalledOnce();
      } finally {
        done();
      }
    });
  });

  describe("a window that crosses the drawer width while navOpen is true", () => {
    const setup = (wide: boolean, inSide = false) => {
      h.effects.length = 0;
      h.refs.length = 0;
      const onNavOpenChange = vi.fn();
      AppShell({ ...base, navOpen: true, onNavOpenChange });
      const [menu, side, backdrop, col] = h.refs;
      const state = { wide };
      const first = { focus: vi.fn() };
      menu!.current = { focus: vi.fn(), getClientRects: () => (state.wide ? [] : [{}]) };
      side!.current = { focus: vi.fn(), querySelectorAll: () => [first], contains: () => inSide };
      backdrop!.current = { focus: vi.fn() };
      col!.current = { inert: false };
      const keys = new Set<(e: any) => void>();
      const doc = { body: {}, activeElement: null as unknown, addEventListener: (_: string, fn: (e: any) => void) => keys.add(fn), removeEventListener: (_: string, fn: (e: any) => void) => keys.delete(fn) };
      const seen = { fire: () => {}, targets: [] as unknown[], off: vi.fn() };
      vi.stubGlobal("document", doc);
      vi.stubGlobal("ResizeObserver", class {
        constructor(fn: () => void) { seen.fire = fn; }
        observe(el: unknown) { seen.targets.push(el); }
        disconnect = seen.off;
      });
      const cleanup = (h.effects[0]!() ?? (() => {})) as () => void;
      return { cleanup, col: col!.current, menu: menu!.current, backdrop: backdrop!.current, first, doc, keys, seen, onNavOpenChange, resize: (to: boolean) => { state.wide = to; seen.fire(); } };
    };
    const run = (fn: () => void) => () => { try { fn(); } finally { vi.unstubAllGlobals(); } };

    it("frees the page when it widens past the drawer width, and holds it again when it narrows", run(() => {
      const t = setup(false);
      expect(t.seen.targets).toEqual([t.menu, t.col]);
      expect(t.col.inert).toBe(true);
      t.resize(true);
      expect(t.col.inert).toBe(false);
      expect(t.keys.size).toBe(0);
      t.resize(false);
      expect(t.col.inert).toBe(true);
      expect(t.keys.size).toBe(1);
      expect(t.onNavOpenChange).not.toHaveBeenCalled();
    }));
    it("turns into a drawer when navOpen was already true on the wide window", run(() => {
      const t = setup(true);
      expect(t.col.inert).toBe(false);
      expect(t.first.focus).not.toHaveBeenCalled();
      t.resize(false);
      expect(t.col.inert).toBe(true);
      expect(t.first.focus).toHaveBeenCalledOnce();
      for (const key of t.keys) key({ key: "Escape" });
      expect(t.onNavOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    }));
    it("leaves focus on the link that has it, in both directions", run(() => {
      const t = setup(false, true);
      t.doc.activeElement = {};
      t.resize(true);
      t.resize(false);
      expect(t.first.focus).not.toHaveBeenCalled();
      expect(t.menu.focus).not.toHaveBeenCalled();
    }));
    it("moves focus off the backdrop, which is gone on the wide window", run(() => {
      // Some browsers have already dropped it to the body by then.
      for (const where of ["backdrop", "body"] as const) {
        const t = setup(false, true);
        t.doc.activeElement = where === "backdrop" ? t.backdrop : t.doc.body;
        t.resize(true);
        expect(t.first.focus).toHaveBeenCalledOnce();
      }
    }));
    it("closing on the wide window does not pull focus to the hidden menu button", run(() => {
      const t = setup(false);
      t.resize(true);
      t.cleanup();
      expect(t.menu.focus).not.toHaveBeenCalled();
      expect(t.seen.off).toHaveBeenCalledOnce();
    }));
  });

  describe("fold motion", () => {
    // in order: menu, side, backdrop, col, close, shell, foldFrom
    const press = (navCollapsed: boolean, widths: [number, number]) => {
      h.layouts.length = 0;
      h.refs.length = 0;
      const onNavCollapsedChange = vi.fn();
      const tree = AppShell({ ...base, navCollapsed, onNavCollapsedChange });
      const [, side, , col, , shell] = h.refs;
      let w = widths[0];
      side!.current = { getBoundingClientRect: () => ({ width: w }), animate: vi.fn(() => ({ cancel: vi.fn(), addEventListener: vi.fn() })) };
      col!.current = { animate: vi.fn(() => ({ cancel: vi.fn(), addEventListener: vi.fn() })) };
      shell!.current = { dataset: {} as Record<string, string>, style: { setProperty: vi.fn(), removeProperty: vi.fn() } };
      const btn = findAll(tree, (e) => typeof e.props?.className === "string" && e.props.className.includes("x-shell-collapse"))[0]!;
      return {
        btn,
        side: side!.current,
        col: col!.current,
        shell: shell!.current,
        click: () => {
          btn.props.onClick();
          w = widths[1];
        },
      };
    };

    it("shows an arrow towards the sidebar's edge while open and away from it as a rail", () => {
      expect(press(false, [296, 60]).btn.props.icon).toBe("sidebar-collapse");
      expect(press(true, [60, 296]).btn.props.icon).toBe("sidebar-expand");
    });
    it("a press slides the column back by the width difference with transform, never animating a width", () => {
      const { col, side, shell, click } = press(false, [296, 60]);
      click();
      h.layouts[0]!();
      expect(shell.dataset.folding).toBe("in");
      expect(col.animate.mock.calls[0][0][0]).toEqual({ transform: "translateX(236px)" });
      expect(side.animate.mock.calls[0][1]).toMatchObject({ pseudoElement: "::after" });
      expect(JSON.stringify([col.animate.mock.calls, side.animate.mock.calls])).not.toMatch(/width|grid/);
    });
    it("unfolding reveals the sidebar with clip-path from the rail's width", () => {
      const { col, side, shell, click } = press(true, [60, 296]);
      click();
      h.layouts[0]!();
      expect(shell.dataset.folding).toBe("out");
      expect(col.animate.mock.calls[0][0][0]).toEqual({ transform: "translateX(-236px)" });
      expect(side.animate.mock.calls[0][0][0]).toEqual({ clipPath: "inset(0 236px 0 0)" });
    });
    it("does not animate without a press (state restored on load) or when the width did not change (drawer)", () => {
      const restored = press(true, [60, 60]);
      expect(h.layouts[0]!()).toBeUndefined();
      expect(restored.col.animate).not.toHaveBeenCalled();
      const drawer = press(false, [280, 280]);
      drawer.click();
      expect(h.layouts[0]!()).toBeUndefined();
      expect(drawer.col.animate).not.toHaveBeenCalled();
    });
  });
});
