import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f: string): string => readFileSync(join(root, "src/styles", f), "utf8");
const all = ["base.css", "inputs.css", "navigation.css", "data.css", "display.css", "status.css", "layout.css", "responsive.css"].map(read).join("\n");
const responsive = read("responsive.css");
/** The body of the first `@media` block whose query contains `query`. */
function media(css: string, query: string): string {
  const start = css.indexOf(query);
  expect(start, query).toBeGreaterThan(-1);
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(start, i);
  }
  return css.slice(start);
}

describe("accessibility CSS", () => {
  it("gives the Switch, the CodeBlock copy button and DataTable sort buttons a 24px hit area without resizing them", () => {
    const rule = /:where\(([^)]*)\)::before \{([^}]*)\}/.exec(all.slice(all.indexOf("SC 2.5.8")));
    expect(rule).not.toBeNull();
    const [, selectors, body] = rule!;
    for (const s of [".agent-switch", ".connect-copy", ".x-table-sort"]) expect(selectors).toContain(s);
    expect(body).toContain("width: max(100%, var(--x-space-6))");
    expect(body).toContain("height: max(100%, var(--x-space-6))");
  });
  it("grows the hit area of the CodeBlock copy button to 44px on touch screens, and not the button", () => {
    const touch = media(responsive, "@media (pointer: coarse) {");
    const rule = /:where\(([^)]*)\)::before \{([^}]*)\}/.exec(touch);
    expect(rule).not.toBeNull();
    expect(rule![1]!.split(", ")).toContain(".connect-copy");
    expect(rule![2]).toContain("width: max(100%, 44px)");
    expect(rule![2]).toContain("height: max(100%, 44px)");
    expect(touch.replace(rule![0], "")).not.toContain(".connect-copy");
  });
  it("grows the hit area of a Switch to 44px on touch screens, but not over the switch above it", () => {
    const touch = media(responsive, "@media (pointer: coarse) {");
    expect(/:where\(([^)]*)\)::before \{([^}]*)\}/.exec(touch)?.[1]?.split(", ")).toContain(".agent-switch");
    // Two areas that overlap: the later one wins. In a list with 8px between the switches it took 44% of the one above.
    const near = /((?:[^{}]|\n)*)\{ top: calc\(50% - var\(--x-space-3\)\); height: calc\(var\(--x-space-3\) \+ 22px\); transform: translateX\(-50%\); \}/.exec(touch);
    expect(near).not.toBeNull();
    for (const s of [".agent-switch + .agent-switch::before", ".x-switch-row + .x-switch-row > .agent-switch::before", "li:has(> .x-switch-row) + li > .x-switch-row > .agent-switch::before"]) expect(near![1]).toContain(s);
  });
  it("lets a tap anywhere in a sortable header cell sort on touch screens, 44px down from the top of the table", () => {
    const touch = media(responsive, "@media (pointer: coarse) {");
    // The table cuts what sticks out above it, so an area centred on the 14px button got 37px. This one starts at the
    // top of the cell, which is what it is placed in. No specificity there: a pinned column stays `sticky`.
    expect(touch).toContain(":where(.x-table thead th) { position: relative; }");
    expect(touch).toContain(".x-table-sort { position: static; }");
    expect(touch).toContain(".x-table-sort::before { inset: 0 0 auto; width: auto; height: max(100%, 44px); transform: none; }");
    // A filter field, or a row that opens on a tap, starts right under the header and keeps its own taps.
    expect(touch).toContain(".x-table thead:has(.x-table-filters, + tbody > tr[data-clickable]) .x-table-sort::before { height: 100%; }");
  });
  it("wraps a long AppShell title to two lines below md instead of an ellipsis", () => {
    const md = media(responsive, "@media (max-width: 767.98px)");
    expect(md).toMatch(/\.x-shell-title-text \{[^}]*white-space: normal;[^}]*-webkit-line-clamp: 2;/);
    expect(md).toMatch(/\.x-shell\[data-titled\] \.x-shell-top \{[^}]*height: auto;/);
  });
  it("shows the AppShell menu button as the grid that centres an icon button's icon", () => {
    expect(read("actions.css")).toMatch(/\.ws-icon-btn \{\s*display: grid;\s*place-items: center;/);
    const layout = read("layout.css");
    const shown = [...layout.matchAll(/\.x-shell-menu \{ display: ([a-z-]+); \}/g)].map((m) => m[1]);
    // `place-items` centres in a grid only: as a flex box the icon stood at the left edge of the button and its focus ring.
    expect(shown).toEqual(["none", "grid", "grid"]);
  });
  it("dims the icon of a Pagination button that is off but has the focus, and not its focus ring", () => {
    const css = read("data.css");
    expect(css).toContain('.x-pagination .ws-icon-btn[aria-disabled="true"] { cursor: default; }');
    expect(css).toContain('.x-pagination .ws-icon-btn[aria-disabled="true"] > svg { opacity: 0.4; }');
  });
  it("AppShell main is the containing block of what it scrolls, so an absolute child cannot stretch the page", () => {
    // A visually hidden input (.x-sr-only, absolute) inside main once pushed the document 371px past the viewport.
    expect(read("layout.css")).toMatch(/\.x-shell-main \{[^}]*overflow: auto;[^}]*position: relative;|\.x-shell-main \{[^}]*position: relative;[^}]*overflow: auto;/);
  });
  it("keeps a focused field clear of the sticky bars (SC 2.4.11)", () => {
    // A field that sits behind a sticky bar is inside the scroller, so without this the browser does not scroll to it.
    const layout = read("layout.css");
    expect(layout).toMatch(/:where\(html, \.x-shell-main\):has\(\.x-savebar\) \{ scroll-padding-block-end:/);
    expect(layout).toMatch(/:where\(html, \.x-shell-main\):has\(\.x-actionbar\[data-flush\]\) \{ scroll-padding-block-start:/);
  });
  it("wraps Card subtitles below md", () => {
    expect(media(responsive, "@media (max-width: 767.98px)")).toMatch(/\.x-card-sub \{[^}]*white-space: normal;/);
  });
  it("fades the edge of a scrolling Segmented or Tabs row that hides more", () => {
    for (const v of ["start", "end", "both"]) expect(all).toMatch(new RegExp(String.raw`\.segmented\[data-scroll-fade="${v}"\][^{]*\.kit-tabs\[data-scroll-fade="${v}"\]|\.kit-tabs\[data-scroll-fade="${v}"\][^{]*\.segmented\[data-scroll-fade="${v}"\]`));
    expect(all).toMatch(/:dir\(rtl\)/);
  });
  it("keeps the hint of a disabled Checkbox readable: it says why the option is off", () => {
    const css = read("inputs.css");
    // Opacity on the row reaches the hint too, whatever colour it has; only the box and the label dim.
    expect(css).not.toMatch(/\.ws-tick\[data-disabled\] \{[^}]*opacity/);
    expect(css).not.toMatch(/\.ws-tick\[data-disabled\] \.ws-tick-(?:text|hint) \{[^}]*opacity/);
    expect(css).toMatch(/\.ws-tick\[data-disabled\] input \{[^}]*opacity: 0\.6;/);
    expect(css).toMatch(/\.ws-tick\[data-disabled\] \.ws-tick-text \{[^}]*color: color-mix\(in srgb, var\(--x-color-ink\) 60%, transparent\);/);
  });
  it("keeps the hint of a disabled RadioGroup option readable, in the card variant too", () => {
    const css = read("inputs.css");
    expect(css).not.toMatch(/\.term-radio\[data-disabled\] \{[^}]*opacity/);
    expect(css).toMatch(/\.term-radio\[data-disabled\] :is\(input, \.term-radio-icon, \.term-radio-badge\) \{ opacity: 0\.6; \}/);
    expect(css).toMatch(/\.term-radio\[data-disabled\] \.term-radio-text \{ color: color-mix\(in srgb, var\(--x-color-ink\) 60%, transparent\); \}/);
    // The hint has a colour of its own, so the dimmed colour of the text around it does not reach it.
    expect(css).toMatch(/\.term-radio-hint \{[^}]*color: var\(--x-color-muted\);/);
  });
  it("draws the count of a Segmented at the full colour of its segment", () => {
    expect(read("inputs.css")).toMatch(/\.segmented-count \{(?![^}]*opacity)[^}]*\}/);
  });
  it("keeps the box of a Checkbox or radio on the first line of a long label on touch screens", () => {
    const touch = media(responsive, "@media (pointer: coarse) {");
    const rule = /\.ws-tick:has\(> \.ws-tick-text\), \.term-radios:not\(\[data-variant="card"\]\) \.term-radio \{([^}]*)\}/.exec(touch);
    expect(rule).not.toBeNull();
    // The rows of text sit in the middle of the 44px, the box at the start of them. The text keeps its own column.
    expect(rule![1]).toMatch(/display: grid;/);
    expect(rule![1]).toMatch(/grid-template-columns: auto minmax\(0, 1fr\);/);
    expect(rule![1]).toMatch(/align-content: center;/);
    expect(rule![1]).toMatch(/align-items: start;/);
  });
  it("lets clicks pass through the always-mounted toast regions", () => {
    expect(all).toMatch(/\.x-shell-toasts, \.x-toaster \{[^}]*pointer-events: none;/);
    expect(all).toMatch(/\.x-toast-live > \* \{[^}]*pointer-events: auto;/);
  });
  it("draws the Combobox clear button at 24px and its box with the border of a Field", () => {
    const css = read("inputs.css");
    expect(css).toMatch(/\.x-combobox-clear \{[^}]*width: 24px; height: 24px;/);
    expect(css).toMatch(/\.x-combobox-box \{[^}]*border: 1px solid var\(--x-color-line-strong\);/);
    // Its height includes the padding (34px beside a 32px Field); touch keeps 44px.
    expect(css).toMatch(/\.x-combobox-box \{[^}]*box-sizing: border-box;[^}]*min-height: 34px;/);
    expect(media(responsive, "@media (pointer: coarse) {")).toContain(".x-combobox-box { min-height: 44px; }");
  });
  it("folds only the lists in the sidebar to a rail, never a NavList in the page", () => {
    const rail = read("layout.css").match(/^.*\[data-nav-collapsed\].*(?:settings-nav|ws-group).*$/gm) ?? [];
    expect(rail.length).toBeGreaterThan(20);
    for (const line of rail) expect(line).toMatch(/ \.x-shell-side \.(?:settings-nav|ws-group)/);
  });
  it("gives a PaletteTrigger in the top bar a width that can shrink, so the bar never pushes the page sideways", () => {
    const css = read("responsive.css");
    const rule = css.indexOf(".x-shell-actions > .x-palette-trigger { flex: 0 1 ");
    expect(rule).toBeGreaterThan(css.indexOf(".x-shell-actions > :not(.search) { flex: none; }"));
  });
  it("wraps a DateRangePicker that is too narrow instead of cutting its dates", () => {
    expect(read("inputs.css")).toMatch(/\.x-date-range-picker \.x-date-control \{ flex-wrap: wrap; \}\n\.x-date-range-picker \.x-date-control input \{ box-sizing: border-box; width: calc\(10ch \+ 2 \* var\(--x-space-2\) \+ 2px\); max-width: 100%; \}/);
  });
  it("keeps a FileDrop as wide as its place and wraps a long file name, so the state and the remove button stay in view", () => {
    const css = read("inputs.css");
    expect(css).toMatch(/\.x-filedrop \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/\.x-filedrop-list \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/\.x-filedrop-main \{[^}]*flex-wrap: wrap;[^}]*min-width: 0;/);
    expect(css).toMatch(/\.x-filedrop-name \{[^}]*overflow-wrap: anywhere;/);
    expect(css).not.toMatch(/\.x-filedrop-name \{[^}]*(?:white-space: nowrap|text-overflow)/);
    expect(css).toMatch(/\.x-filedrop-errors \{[^}]*overflow-wrap: anywhere;/);
  });
  it("sizes the ColorField code box in its own mono face, so all seven characters show in any page font", () => {
    const css = read("inputs.css");
    // ch in the grid would be the ch of the page font, which is narrower than the mono face.
    expect(css).not.toMatch(/\.x-colour-field \{[^}]*\dch/);
    expect(css).toMatch(/\.x-colour-field-hex \{[^}]*box-sizing: border-box;[^}]*width: calc\(8ch \+ 2 \* var\(--x-space-2\) \+ 2px\);/);
  });
  it("compact density also tightens DescriptionList and Textarea", () => {
    const css = read("density.css");
    expect(css).toMatch(/\[data-density="compact"\] \.x-dl\[data-layout="rows"\] \.x-dl-item \{/);
    expect(css).toMatch(/\[data-density="compact"\] \.kit-textarea \{/);
  });
  it("fits the avatar of an AccountMenu in the 28px controls of compact density", () => {
    const mouse = media(read("density.css"), "@media not all and (pointer: coarse)");
    expect(mouse).toMatch(/\[data-density="compact"\] \.x-menubutton-avatar \{ padding: 0; \}/);
    expect(mouse).toMatch(/\[data-density="compact"\] \.x-menubutton-avatar \.x-avatar \{ --x-avatar-size: var\(--x-control-h\); \}/);
  });
  it("keeps the rows of a picker list at full height, and gives the list of a combobox its own room in a dialog", () => {
    const inputs = read("inputs.css");
    expect(inputs).toMatch(/\.x-search-picker-option \{ flex: none;/);
    expect(inputs).toMatch(/\.x-combobox-option \{ flex: none;/);
    // A dialog scrolls: a floating list is clipped by it and covers its actions.
    expect(inputs).toContain(".dialog .x-combobox-list { position: static;");
  });
});
