import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { rovingIndex } from "../../internal/keys";

const setInner = vi.fn();
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useState: (v: unknown) => [v, setInner], useRef: (v: unknown) => ({ current: v }) }));
const { Tabs } = await import("./Tabs");
const { scrollFadeRef } = await import("../../internal/scroll-fade");

const items = [
  { id: "changes", label: "Changes", badge: 4 },
  { id: "checks", label: "Checks", badge: 1, badgeTone: "danger" as const },
  { id: "notes", label: "Notes", disabled: true },
];

describe("Tabs", () => {
  it("is a tablist with one tabbable selected tab", () => {
    const html = renderToStaticMarkup(<Tabs items={items} value="checks" label="Worktree panel" idPrefix="wt" />);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Worktree panel"');
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html).toMatch(/id="wt-tab-checks" aria-controls="wt-panel-checks" aria-selected="true" tabindex="0"/);
    expect(html).toContain('data-tone="danger"');
    expect(html).toContain('data-variant="underline"');
  });
  it("selects the first tab by default and supports the pill variant", () => {
    const html = renderToStaticMarkup(<Tabs items={items} variant="pill" />);
    expect(html).toMatch(/aria-selected="true" tabindex="0"[^>]*>Changes/);
    expect(html).toContain('data-variant="pill"');
  });
  it("size sm sets data-size; md leaves it off", () => {
    expect(renderToStaticMarkup(<Tabs items={items} size="sm" />)).toContain('data-size="sm"');
    expect(renderToStaticMarkup(<Tabs items={items} />)).not.toContain("data-size");
  });
  it("wires click", () => {
    const onChange = vi.fn();
    findAll(Tabs({ items, onChange }), (e) => e.type === "button")[1]!.props.onClick();
    expect(onChange).toHaveBeenCalledWith("checks");
    expect(setInner).toHaveBeenCalledWith("checks");
  });
  it("moves with arrows, Home and End, skipping disabled tabs", () => {
    const off = (i: number) => i === 2;
    expect(rovingIndex("ArrowRight", 1, 3, "horizontal", off)).toBe(0);
    expect(rovingIndex("ArrowLeft", 0, 3, "horizontal", off)).toBe(1);
    expect(rovingIndex("Home", 1, 3)).toBe(0);
    expect(rovingIndex("End", 0, 3, "horizontal", off)).toBe(1);
    expect(rovingIndex("ArrowDown", 0, 3)).toBeNull();
  });
  it("marks the edges that hide more tabs when the row scrolls", () => {
    expect((Tabs({ items }) as any).ref).toBe(scrollFadeRef);
  });
});

describe("Tabs badge colour", () => {
  it("draws the count in the on-accent ink, which stays opaque under the glass material", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const css = readFileSync(resolve(__dirname, "../../styles/navigation.css"), "utf8");
    const rule = css.match(/\n\.kit-tab-badge \{[^}]*\}/)?.[0] ?? "";
    // --bg-0 is `transparent` under [data-material="glass"], which made the number vanish.
    expect(rule).not.toMatch(/color: var\(--bg-0\)/);
    expect(rule).toMatch(/\bcolor: var\(--x-color-on-accent\)/);
  });
});
