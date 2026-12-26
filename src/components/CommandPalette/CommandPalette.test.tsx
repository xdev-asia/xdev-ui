import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const setAt = vi.fn();
let calls = 0;
const effects = vi.hoisted(() => [] as (() => void | (() => void))[]);
vi.mock("react", async (orig) => {
  const real = await orig<typeof import("react")>();
  return {
    ...real,
    useId: () => "p",
    useRef: (v: unknown) => ({ current: v }),
    useEffect: (fn: () => void) => void effects.push(fn),
    // CommandPalette calls useState four times per render: query, filter, active index, scope.
    useState: (v: unknown) => {
      const n = calls++ % 4;
      return n === 2 ? [(globalThis as { __at?: number }).__at ?? v, setAt] : [v, vi.fn()];
    },
  };
});
const { CommandPalette } = await import("./CommandPalette");

beforeEach(() => {
  calls = 0;
  setAt.mockClear();
});

const sections = [
  {
    title: "Sessions",
    rows: [{ title: "fix-auth", state: "done" as const }, { title: "docs", icon: "docs" as const }],
  },
];

describe("CommandPalette", () => {
  it("renders dialog, listbox and a selected first option", () => {
    const html = renderToStaticMarkup(<CommandPalette title="Jump" sections={sections} />);
    expect(html).toContain('role="dialog"');
    expect(html).toContain('role="listbox"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain("pal-input");
  });
  it("highlights the query and shows the empty state", () => {
    expect(renderToStaticMarkup(<CommandPalette sections={sections} defaultQuery="auth" />)).toContain("pal-hit");
    expect(renderToStaticMarkup(<CommandPalette sections={sections} defaultQuery="zzz" />)).toContain("pal-empty");
  });
  it("renders filter chips with aria-pressed", () => {
    expect(renderToStaticMarkup(<CommandPalette sections={sections} filters={["All", "Files"]} />)).toContain('aria-pressed="true"');
  });
  it("is a combobox with a name, listbox id and active descendant", () => {
    const html = renderToStaticMarkup(<CommandPalette title="Jump" sections={sections} />);
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-controls="p-list"');
    expect(html).toContain('id="p-list"');
    expect(html).toContain('aria-activedescendant="p-opt-0"');
    expect(html).toContain('id="p-opt-0"');
    expect(html).toContain('aria-labelledby="p-title"');
    expect(html).toContain('id="p-title"');
  });
  it("names the input by label when there is no title, never by the placeholder", () => {
    const html = renderToStaticMarkup(<CommandPalette sections={sections} placeholder="Find things" labels={{ search: "Find" }} />);
    expect(html).toContain('aria-label="Find"');
    expect(html).not.toContain('aria-label="Find things"');
    expect(html).not.toContain("aria-labelledby");
  });
  it("collapses and drops the active descendant when nothing matches", () => {
    const html = renderToStaticMarkup(<CommandPalette sections={sections} defaultQuery="zzz" />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("aria-activedescendant");
  });
  it("ArrowUp/ArrowDown/Home/End move the active option without moving the caret", () => {
    const input = findAll(CommandPalette({ sections }), (e) => e.type === "input")[0]!;
    for (const [key, want] of [["ArrowDown", 1], ["ArrowUp", 1], ["Home", 0], ["End", 1]] as const) {
      const ev = { key, preventDefault: vi.fn() };
      input.props.onKeyDown(ev);
      expect(ev.preventDefault).toHaveBeenCalled();
      expect(setAt).toHaveBeenLastCalledWith(want);
    }
    const other = { key: "a", preventDefault: vi.fn() };
    input.props.onKeyDown(other);
    expect(other.preventDefault).not.toHaveBeenCalled();
  });
  describe("host API", () => {
    const rows = [
      { title: "alpha", id: "a", hint: "Ctrl+A" },
      { title: "beta", id: "b", disabled: true },
      { title: "gamma", id: "c" },
    ];
    const two = [{ title: "One", rows: rows.slice(0, 1) }, { title: "Two", rows: rows.slice(1) }];
    const input = (el: ReturnType<typeof CommandPalette>) => findAll(el, (e) => e.type === "input")[0]!;
    const key = (k: string) => ({ key: k, preventDefault: vi.fn(), stopPropagation: vi.fn() });

    it("renders nothing when open is false and a backdrop when open is true", () => {
      expect(renderToStaticMarkup(<CommandPalette sections={two} open={false} />)).toBe("");
      const html = renderToStaticMarkup(<CommandPalette sections={two} open />);
      expect(html).toContain("pal-backdrop");
      expect(html).toContain(`aria-modal="true"`);
      expect(renderToStaticMarkup(<CommandPalette sections={two} />)).not.toContain("pal-backdrop");
    });
    it("focuses the input when the host opens it, and leaves focus alone inline", () => {
      const isInput = (e: { props: { role?: string } }) => e.props.role === "combobox";
      const [framed] = findAll(CommandPalette({ sections: two, open: true, onClose: vi.fn() })!, isInput);
      expect(framed!.props.autoFocus).toBe(true);
      const [inline] = findAll(CommandPalette({ sections: two })!, isInput);
      expect(inline!.props.autoFocus).toBe(false);
    });
    it("calls onClose on Escape and on a backdrop click only", () => {
      const onClose = vi.fn();
      const el = CommandPalette({ sections: two, open: true, onClose })!;
      const [backdrop] = findAll(el, (e) => e.props.className === "pal-backdrop");
      backdrop!.props.onMouseDown({ target: 1, currentTarget: 2 });
      expect(onClose).not.toHaveBeenCalled();
      backdrop!.props.onMouseDown({ target: 1, currentTarget: 1 });
      expect(onClose).toHaveBeenCalledTimes(1);
      const [dialog] = findAll(el, (e) => e.props.role === "dialog");
      dialog!.props.onKeyDown(key("a"));
      expect(onClose).toHaveBeenCalledTimes(1);
      dialog!.props.onKeyDown(key("Escape"));
      expect(onClose).toHaveBeenCalledTimes(2);
    });
    it("over a backdrop keeps Tab and Escape from the layer it was opened from; inline it leaves them", () => {
      vi.stubGlobal("document", { activeElement: null });
      const stops = (props: object, k: string) => {
        const [dialog] = findAll(CommandPalette({ sections: two, ...props })!, (e) => e.props.role === "dialog");
        const e = { ...key(k), currentTarget: { querySelectorAll: () => [] } };
        dialog!.props.onKeyDown(e);
        return e.stopPropagation.mock.calls.length;
      };
      try {
        for (const k of ["Tab", "Escape"]) {
          expect(stops({ open: true, onClose: vi.fn() }, k), k).toBe(1);
          expect(stops({}, k), k).toBe(0);
        }
        expect(stops({ open: true, onClose: vi.fn() }, "ArrowDown")).toBe(0);
      } finally {
        vi.unstubAllGlobals();
      }
    });
    it("gives the focus back when it closes, unless the app already moved it", () => {
      const opener = { focus: vi.fn() };
      const doc = { activeElement: opener as unknown, body: {} };
      vi.stubGlobal("document", doc);
      try {
        effects.length = 0;
        renderToStaticMarkup(<CommandPalette sections={two} />);
        expect(effects).toHaveLength(0); // inline it never takes the focus
        renderToStaticMarkup(<CommandPalette sections={two} open onClose={() => {}} />);
        expect(effects).toHaveLength(1);
        const closed = effects[0]!() as () => void;
        doc.activeElement = { name: "editor" };
        closed();
        expect(opener.focus).not.toHaveBeenCalled();
        doc.activeElement = doc.body;
        closed();
        expect(opener.focus).toHaveBeenCalledOnce();
      } finally {
        vi.unstubAllGlobals();
      }
    });
    it("selects the active row on Enter and on click, never a disabled row", () => {
      const onSelect = vi.fn();
      const el = CommandPalette({ sections: two, onSelect })!;
      const ev = key("Enter");
      input(el).props.onKeyDown(ev);
      expect(ev.preventDefault).toHaveBeenCalled();
      expect(onSelect).toHaveBeenLastCalledWith(rows[0]);
      const opts = findAll(el, (e) => e.props.role === "option");
      opts[2]!.props.onClick();
      expect(onSelect).toHaveBeenLastCalledWith(rows[2]);
      onSelect.mockClear();
      opts[1]!.props.onClick();
      expect(onSelect).not.toHaveBeenCalled();
    });
    it("leaves Enter alone without onSelect", () => {
      const ev = key("Enter");
      input(CommandPalette({ sections: two })!).props.onKeyDown(ev);
      expect(ev.preventDefault).not.toHaveBeenCalled();
    });
    it("moves across sections, skips disabled rows and wraps", () => {
      const el = CommandPalette({ sections: two })!;
      input(el).props.onKeyDown(key("ArrowDown"));
      expect(setAt).toHaveBeenLastCalledWith(2);
      input(el).props.onKeyDown(key("ArrowUp"));
      expect(setAt).toHaveBeenLastCalledWith(2);
      input(el).props.onKeyDown(key("End"));
      expect(setAt).toHaveBeenLastCalledWith(2);
    });
    it("marks disabled options, ids and hints", () => {
      const html = renderToStaticMarkup(<CommandPalette sections={two} />);
      expect(html).toContain(`aria-disabled="true"`);
      expect(html).toContain(`data-row-id="a"`);
      expect(html).toContain("Ctrl+A");
      expect(html).toContain("pal-hint");
    });
    it("keeps focus on the input when a row is pressed", () => {
      const el = CommandPalette({ sections: two })!;
      const ev = { preventDefault: vi.fn() };
      findAll(el, (e) => e.props.role === "option")[0]!.props.onMouseDown(ev);
      expect(ev.preventDefault).toHaveBeenCalled();
    });
    it("is controlled by query and reports changes", () => {
      const onQueryChange = vi.fn();
      const html = renderToStaticMarkup(<CommandPalette sections={two} query="gam" defaultQuery="zzz" />);
      expect(html).toContain(`value="gam"`);
      expect(html).not.toContain("pal-empty");
      const el = CommandPalette({ sections: two, query: "gam", onQueryChange })!;
      input(el).props.onChange({ target: { value: "gamm" } });
      expect(onQueryChange).toHaveBeenCalledWith("gamm");
    });
    it("renders scopes as a Segmented group and reports changes", () => {
      const scopes = [{ value: "all", label: "All" }, { value: "files", label: "Files" }];
      const html = renderToStaticMarkup(<CommandPalette sections={two} scopes={scopes} scope="files" />);
      expect(html).toContain("pal-scopes");
      expect(html).toContain(`aria-label="Scope"`);
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
      expect(html).toMatch(/aria-pressed="true"[^>]*>Files/);
      const onScopeChange = vi.fn();
      const el = CommandPalette({ sections: two, scopes, onScopeChange })!;
      findAll(el, (e) => typeof e.props.onChange === "function" && "options" in e.props)[0]!.props.onChange("files");
      expect(onScopeChange).toHaveBeenCalledWith("files");
      expect(renderToStaticMarkup(<CommandPalette sections={two} />)).not.toContain("pal-scopes");
    });
    it("filter: true keeps the substring filter, false shows every row in order, a function replaces the test", () => {
      const q = (props: object) => renderToStaticMarkup(<CommandPalette sections={two} query="gam" {...props} />);
      expect(q({})).not.toContain("alpha");
      expect(q({ filter: true })).not.toContain("alpha");
      const all = q({ filter: false });
      const at = (id: string) => all.indexOf(`data-row-id="${id}"`);
      expect(at("a")).toBeGreaterThan(-1);
      expect(at("a")).toBeLessThan(at("b"));
      expect(at("b")).toBeLessThan(at("c"));
      const fn = vi.fn((r: { title: string }, query: string) => r.title.startsWith("b") && query === "gam");
      const html = q({ filter: fn });
      expect(html).toContain("beta");
      expect(html).not.toContain("alpha");
      expect(html).not.toContain('data-row-id="c"');
      expect(fn).toHaveBeenCalledWith(expect.objectContaining({ title: "beta" }), "gam");
    });
    it("filter: false with no rows left still shows the empty state", () => {
      expect(renderToStaticMarkup(<CommandPalette sections={[]} filter={false} />)).toContain("pal-empty");
    });
    it("renders label instead of title, with leading before the icon and meta after the hint", () => {
      const rows = [{ id: "x", title: "plain", label: <b className="fz">pl</b>, leading: <i className="lead" />, meta: <u className="mt" />, hint: "H", icon: "docs" as const }];
      const html = renderToStaticMarkup(<CommandPalette sections={[{ title: "S", rows }]} defaultQuery="pl" />);
      expect(html).toContain('<b class="fz">pl</b>');
      expect(html).not.toContain("plain");
      expect(html).not.toContain("pal-hit");
      expect(html.indexOf("pal-leading")).toBeLessThan(html.indexOf("pal-icon"));
      expect(html.indexOf("pal-hint")).toBeLessThan(html.indexOf("pal-meta"));
      const bare = renderToStaticMarkup(<CommandPalette sections={[{ title: "S", rows: [{ title: "plain" }] }]} />);
      expect(bare).not.toContain("pal-leading");
      expect(bare).not.toContain("pal-meta");
    });
    it("the default filter still tests title when a label is set", () => {
      const rows = [{ title: "plain", label: <b>other</b> }];
      expect(renderToStaticMarkup(<CommandPalette sections={[{ title: "S", rows }]} query="plain" />)).toContain("<b>other</b>");
      expect(renderToStaticMarkup(<CommandPalette sections={[{ title: "S", rows }]} query="other" />)).toContain("pal-empty");
    });
    it("renders inputAddon next to the input and nothing extra without it", () => {
      const html = renderToStaticMarkup(<CommandPalette sections={two} inputAddon={<button type="button" className="sc">Scope</button>} />);
      expect(html).toContain("pal-input-row");
      expect(html.indexOf("pal-input ")).toBeLessThan(html.indexOf("pal-input-addon"));
      expect(html).toContain('<button type="button" class="sc">Scope</button>');
      const bare = renderToStaticMarkup(<CommandPalette sections={two} />);
      expect(bare).not.toContain("pal-input-row");
      expect(bare).not.toContain("pal-input-addon");
    });
    it("onInputKeyDown runs first and a preventDefault skips the palette's own handling", () => {
      const onSelect = vi.fn();
      const onInputKeyDown = vi.fn();
      const el = CommandPalette({ sections: two, onSelect, onInputKeyDown })!;
      const ev = { ...key("ArrowDown"), defaultPrevented: false };
      input(el).props.onKeyDown(ev);
      expect(onInputKeyDown).toHaveBeenCalledWith(ev);
      expect(setAt).toHaveBeenLastCalledWith(2);
      setAt.mockClear();
      const claim = vi.fn((e: { preventDefault: () => void; defaultPrevented: boolean }) => {
        e.preventDefault();
        e.defaultPrevented = true;
      });
      const el2 = CommandPalette({ sections: two, onSelect, onInputKeyDown: claim as never })!;
      for (const k of ["ArrowDown", "Enter", "Home"]) input(el2).props.onKeyDown({ ...key(k), defaultPrevented: false });
      expect(setAt).not.toHaveBeenCalled();
      expect(onSelect).not.toHaveBeenCalled();
    });
    it("never selects on Enter while an IME composes, and still selects after", () => {
      const onSelect = vi.fn();
      const el = CommandPalette({ sections: two, onSelect })!;
      const composing = { ...key("Enter"), nativeEvent: { isComposing: true } };
      input(el).props.onKeyDown(composing);
      expect(onSelect).not.toHaveBeenCalled();
      expect(composing.preventDefault).not.toHaveBeenCalled();
      input(el).props.onKeyDown({ ...key("ArrowDown"), nativeEvent: { isComposing: true } });
      expect(setAt).not.toHaveBeenCalled();
      input(el).props.onKeyDown({ ...key("Enter"), keyCode: 229 });
      expect(onSelect).not.toHaveBeenCalled();
      input(el).props.onKeyDown({ ...key("Enter"), nativeEvent: { isComposing: false } });
      expect(onSelect).toHaveBeenCalledTimes(1);
    });
    it("activeId drives aria-selected and the active descendant", () => {
      const html = renderToStaticMarkup(<CommandPalette sections={two} activeId="c" />);
      expect(html).toContain('aria-activedescendant="p-opt-2"');
      expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
      expect(html).toMatch(/id="p-opt-2"[^>]*aria-selected="true"/);
      const unknown = renderToStaticMarkup(<CommandPalette sections={two} activeId="nope" />);
      expect(unknown).toContain('aria-activedescendant="p-opt-0"');
      const none = renderToStaticMarkup(<CommandPalette sections={two} activeId="c" defaultQuery="zzz" />);
      expect(none).not.toContain("aria-activedescendant");
    });
    it("a controlled activeId pointing at a disabled row falls back to the first enabled row", () => {
      expect(renderToStaticMarkup(<CommandPalette sections={two} activeId="b" />)).toContain('aria-activedescendant="p-opt-0"');
    });
    it("onActiveChange reports the id the keys move to, and moves from activeId", () => {
      const onActiveChange = vi.fn();
      const el = CommandPalette({ sections: two, onActiveChange })!;
      input(el).props.onKeyDown(key("ArrowDown"));
      expect(onActiveChange).toHaveBeenLastCalledWith("c");
      input(el).props.onKeyDown(key("Home"));
      expect(onActiveChange).toHaveBeenLastCalledWith("a");
      const ctl = CommandPalette({ sections: two, activeId: "c", onActiveChange })!;
      input(ctl).props.onKeyDown(key("ArrowDown"));
      expect(onActiveChange).toHaveBeenLastCalledWith("a");
      onActiveChange.mockClear();
      input(el).props.onKeyDown(key("a"));
      expect(onActiveChange).not.toHaveBeenCalled();
    });
    it("Enter selects the controlled active row", () => {
      const onSelect = vi.fn();
      input(CommandPalette({ sections: two, activeId: "c", onSelect })!).props.onKeyDown(key("Enter"));
      expect(onSelect).toHaveBeenLastCalledWith(rows[2]);
    });
    it("stays uncontrolled without activeId", () => {
      expect(renderToStaticMarkup(<CommandPalette sections={two} />)).toContain('aria-activedescendant="p-opt-0"');
    });
    it("shows emptyText and footer when given", () => {
      const html = renderToStaticMarkup(<CommandPalette sections={two} defaultQuery="zzz" emptyText="Nothing here" footer={<b>Tip</b>} />);
      expect(html).toContain("Nothing here");
      expect(html).not.toContain("No matches");
      expect(html).toContain("pal-foot-extra");
      expect(renderToStaticMarkup(<CommandPalette sections={two} />)).not.toContain("pal-foot-extra");
    });
  });
  it("scrolls its rows between the input and the footer when they are taller than the window", () => {
    // The palette used to grow past the window: `reveal` had no scrolled list, so the active row left the screen.
    const css = readFileSync(new URL("../../styles/overlays.css", import.meta.url), "utf8");
    const rule = (selector: string): string => css.split("\n").find((line) => line.startsWith(`${selector} {`)) ?? "";
    expect(rule(".pal-backdrop > .palette")).toMatch(/display: flex; flex-direction: column; max-height: 100%;/);
    expect(rule(".pal-backdrop > .palette > :not(.pal-list)")).toContain("flex: none;");
    expect(rule(".pal-backdrop > .palette > .pal-list")).toMatch(/min-height: 0; overflow-y: auto;/);
    // Everything but the rows is a sibling of the list, so it stays in view.
    const html = renderToStaticMarkup(<CommandPalette onClose={() => {}} title="Find" sections={[{ title: "Files", rows: [{ title: "a" }] }]} />);
    expect(html).toMatch(/^<div class="pal-backdrop"><div class="palette"/);
    expect(html).toMatch(/<input [^>]*\/><div class="pal-list"[^>]*>.*<\/div><div class="pal-foot">/);
  });
});
