import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (name: string): string => readFileSync(new URL(name, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const layout = read("./layout.css");
const tokens = read("./tokens.css");

/** Rules outside any `@media` or `@container`, and all blocks of one at-rule joined. */
const everyWidth = layout.replace(/@(?:media|container|supports)[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
const at = (query: string): string => [...layout.matchAll(new RegExp(String.raw`@(?:media|container) \(${query}\)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}`, "g"))].map((m) => m[1]).join("\n");
const body = (css: string, selector: RegExp): string => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => selector.test(s!.trim())).map(([, , b]) => b).join("\n");

describe("AppShell frame=sheet", () => {
  // The two widths at which a sidebar can stand beside the page.
  const cases = [
    ["min-width: 48rem", ':not([data-drawer="lg"])'],
    ["min-width: 64rem", '[data-drawer="lg"]'],
  ] as const;
  it.each(cases)("%s: lifts the page off the ground", (query, drawer) => {
    const col = body(at(query), new RegExp(`${drawer.replace(/[[\]().*]/g, "\\$&")}.*\\.x-shell-col$`));
    expect(col).toMatch(/margin: var\(--x-space-2\)/);
    expect(col).toContain("overflow: clip;");
  });
  it.each(cases)("%s: leaves air above the title, so it does not touch the round edge of the sheet", (query) => {
    expect(body(at(query), /data-frame="sheet".*> \.x-shell-top$/)).toMatch(/box-sizing: content-box;[\s\S]*padding-block-start: var\(--x-space-2\);/);
  });
  it.each(cases)("%s: writes the menu in the page's ink: the ground is darker than a panel, most of all on glass", (query) => {
    expect(body(at(query), /:is\(\.settings-nav-item, \.settings-nav-title\)$/)).toContain("color: var(--text-1);");
  });
  it("stays flush with the window while the sidebar is a drawer, and in the focus view, in the colour of the sheet", () => {
    const col = body(everyWidth, /^\.x-shell\[data-frame="sheet"\] > \.x-shell-col$/);
    expect(col).toContain("--bg-0: var(--sheet);");
    expect(col).toContain("background: var(--bg-0);");
    expect(col).not.toMatch(/margin|border|shadow/);
    for (const [query] of cases) {
      const selectors = [...at(query).matchAll(/([^{}]+)\{/g)].map((m) => m[1]!).filter((s) => s.includes("data-frame"));
      expect(selectors.length).toBeGreaterThan(0);
      for (const s of selectors) expect(s).toContain(":not([data-chrome-hidden])");
    }
  });
  it("has an opaque sheet colour in every ground, also on the glass material", () => {
    const values = [...tokens.matchAll(/--sheet: ([^;]+);/g)].map((m) => m[1]!);
    expect(values).toHaveLength(2 + 4 * 2);
    for (const v of values) expect(v).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("settings pages on a wide window", () => {
  it("caps the settings column, so a control never stands a window away from its label", () => {
    expect(body(everyWidth, /^\.x-settings-layout-main$/)).toMatch(/max-inline-size: 51\.25rem;/);
  });
  it("caps an aside section too", () => {
    expect(body(everyWidth, /^\.x-form-section\[data-layout="aside"\]$/)).toContain("max-inline-size: var(--x-container-lg);");
  });
  it("keeps short settings at their own height above the example: the room left on a tall page goes to the example", () => {
    expect(body(everyWidth, /^\.x-settings-layout\[data-preview\] > \.x-settings-layout-grid$/)).toContain("grid-template-rows: auto 1fr;");
    expect(body(at("min-width: 60rem"), /\.x-settings-layout\[data-preview\] > \.x-settings-layout-grid$/)).toContain("grid-template-rows: 1fr;");
  });
  it("puts the preview beside the settings by the width of the page, not of the window", () => {
    expect(body(at("min-width: 60rem"), /\.x-settings-layout\[data-preview\] > \.x-settings-layout-grid$/)).toMatch(/grid-template-columns: minmax\(0, 51\.25rem\) minmax\(24rem, 1fr\);/);
  });
  it("lines the rows of a plain section up with its heading", () => {
    expect(body(everyWidth, /^\.x-form-section\[data-layout="plain"\] \.settings-item$/)).toContain("padding-inline: 0;");
  });
  it("takes the box off a plain section", () => {
    expect(body(everyWidth, /^\.x-form-section\[data-layout="plain"\]$/)).toMatch(/border: 0;[\s\S]*background: none;/);
  });
});
