import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/styles/responsive.css"), "utf8");
const tokens = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8")) as {
  breakpoint: { tokens: { name: string; value: string }[] };
};
const bp = (name: string): number => parseFloat(tokens.breakpoint.tokens.find((t) => t.name === name)!.value);

describe("responsive.css", () => {
  it("is imported last by index.css", () => {
    const index = readFileSync(join(root, "src/styles/index.css"), "utf8").trim().split("\n");
    expect(index[index.length - 1]).toBe('@import "./responsive.css";');
  });
  it("media queries sit just below the sm and md breakpoint tokens", () => {
    const queries = [...css.matchAll(/@media \(max-width: ([\d.]+)px\)/g)].map((m) => Number(m[1]));
    expect(queries.sort()).toEqual([bp("x-bp-sm") - 0.02, bp("x-bp-md") - 0.02].sort());
    const mins = [...css.matchAll(/@media \(min-width: ([\d.]+)rem\)/g)].map((m) => Number(m[1]) * 16);
    expect(mins).toEqual([bp("x-bp-sm")]);
  });
  it("gives touch pointers a 44px hit area", () => {
    const touch = css.slice(css.indexOf("@media (pointer: coarse)"));
    expect(touch).toMatch(/\.ws-icon-btn[^{]*\{\s*min-width: 44px;\s*min-height: 44px;/);
    expect(touch).toMatch(/\.btn,[^{]*\{\s*min-height: 44px;/);
  });
  it("turns the modal dialog into a full-width sheet and the drawer full width below sm", () => {
    const phone = css.slice(css.indexOf("@media (max-width: 639.98px)"));
    expect(phone).toMatch(/\.dialog-backdrop\[data-modal\] \{ place-items: end stretch;/);
    expect(phone).toMatch(/\.x-drawer, \.x-drawer\[data-size="wide"\] \{ width: 100%;/);
  });
  it("draws the primary action of a dialog on top below sm, whichever way the row is written", () => {
    const phone = css.slice(css.indexOf("@media (max-width: 639.98px)"), css.indexOf("@media (pointer: coarse)"));
    // A row Dialog has not turned round (an app's own markup) is only drawn the other way.
    expect(phone).toContain(".dialog-actions { flex-direction: column-reverse; align-items: stretch; }");
    expect(phone).toContain(".dialog-actions[data-reversed] { flex-direction: column; }");
    const source = readFileSync(join(root, "src/components/Dialog/DialogActions.tsx"), "utf8");
    expect(source).toContain(`"(max-width: ${bp("x-bp-sm") - 0.02}px)"`);
  });
  it("moves the toasts off the buttons of an open modal", () => {
    // Dialog and FormDialog are bottom sheets on a phone, and toasts sit at the bottom above them.
    const phone = css.slice(css.indexOf("@media (max-width: 639.98px)"), css.indexOf("@media (pointer: coarse)"));
    expect(phone).toMatch(/body:has\(\.dialog-backdrop\[data-modal\]\) :is\(\.x-toaster, \.x-shell-toasts\) \{ top: [^;]+; bottom: auto; \}/);
    // A sheet nearly as tall as the screen makes room while a toast is up.
    expect(phone).toMatch(/body:has\(\.x-toast-live:not\(:empty\)\) \.dialog-backdrop\[data-modal\] \.dialog(?:\[data-size="wide"\])? /);
    // Drawers pin their buttons to the bottom at every width.
    const all = css.slice(0, css.indexOf("@media"));
    expect(all).toMatch(/:has\(\.x-drawer-root\[data-modal\] [^{]*\.x-drawer-foot\) :is\(\.x-toaster, \.x-shell-toasts\) \{ bottom: /);
    expect(all).toMatch(/body:has\(\.x-drawer-root\[data-modal\] > \.x-drawer\[data-side="bottom"\]\) :is\(\.x-toaster, \.x-shell-toasts\) \{ top: [^;]+; bottom: auto; \}/);
  });
  it("breaks long mono text and keeps toolbars wrapping", () => {
    expect(css).toContain(".ws-mono { overflow-wrap: anywhere; }");
    expect(css).toMatch(/\.pane-head \{ flex-wrap: wrap;/);
    expect(css).toMatch(/\.x-savebar \{ flex-wrap: wrap;/);
  });
  it("a header that stays is never see-through, in a bare table either", () => {
    const data = readFileSync(resolve(__dirname, "../src/styles/data.css"), "utf8");
    expect(data).toContain('.x-table-wrap[data-bare]:not([data-scroll]) .x-table th { background: transparent; }');
    expect(data).not.toMatch(/\[data-bare\] \.x-table th \{/);
  });
  it("keeps what a stacked cell holds inside the card", () => {
    const stack = css.slice(css.indexOf("@container (max-width: 480px)"), css.indexOf("@media"));
    // Mono and "min" cells do not wrap in a wide table; in a card a long key or address breaks.
    expect(stack).toMatch(/\.x-table-wrap\[data-stack\] tbody td \{[^}]*white-space: normal;[^}]*overflow-wrap: anywhere;/);
    // max-width only: a min-width: 0 here would beat the 44px of an icon button on touch screens.
    expect(stack).toMatch(/\.x-table-wrap\[data-stack\] tbody td > \* \{ max-width: 100%; \}/);
    // A button keeps its label on one line; the row around it wraps instead.
    expect(stack).toMatch(/\.x-table-wrap\[data-stack\] tbody td :has\(> :is\(\.btn, [^{]*\) \{ flex-wrap: wrap; \}/);
    expect(stack).toMatch(/\.x-table-wrap\[data-stack\] tbody td :is\(\.badge, \.ws-tag\) \{ white-space: normal; \}/);
  });
  it("puts the drag handle of a stacked row on the line of its first cell", () => {
    const stack = css.slice(css.indexOf("@container (max-width: 480px)"), css.indexOf("@media"));
    expect(stack).toMatch(/\.x-table-wrap\[data-stack\] tbody td\.x-table-handle-cell \{ float: inline-end; padding: 0; \}/);
    // A cell that is not a flow root would run under the float.
    expect(stack).toMatch(/td\.x-table-handle-cell ~ td:not\(\.x-table-handle-cell\) \{ display: flow-root; \}/);
  });
  it("keeps every part of a stacked cell in the value column, not only the first", () => {
    const stack = css.slice(css.indexOf("@container (max-width: 480px)"), css.indexOf("@media"));
    const cell = /\.x-table-wrap\[data-stack\] tbody td\[data-label\] \{([^}]*)\}/.exec(stack)?.[1] ?? "";
    const label = /\.x-table-wrap\[data-stack\] tbody td\[data-label\]::before \{([^}]*)\}/.exec(stack)?.[1] ?? "";
    // In a grid each part of the cell is an item of its own: the second one, or the text after an icon, went under the label.
    expect(cell).not.toMatch(/display: (?:inline-)?(?:grid|flex)/);
    // The label hangs in the padding: taller than the value, it still holds the cell open (flow-root).
    expect(cell).toContain("display: flow-root;");
    expect(cell).toContain("padding-inline-start: calc(var(--x-stack-label) + var(--x-space-3));");
    expect(label).toContain("float: inline-start;");
    expect(label).toContain("width: var(--x-stack-label);");
    expect(label).toContain("margin-inline: calc(-1 * (var(--x-stack-label) + var(--x-space-3))) var(--x-space-3);");
  });
  it("takes what a stacked table clips out of the tab order: the focus never goes where nobody sees it", () => {
    const stack = css.slice(css.indexOf("@container (max-width: 480px)"), css.indexOf("@media"));
    // The header cells are only clipped, so that a screen reader still finds the columns; a clipped button takes Tab.
    const rule = /\.x-table-wrap\[data-stack\] thead th:not\(\.x-table-check\) :is\(([^)]*)\) \{ visibility: hidden; \}/.exec(stack);
    expect(rule).not.toBeNull();
    // The sort buttons, the column resizers ([tabindex]) and whatever else an app puts in a header.
    for (const s of ["a", "button", "input", "select", "textarea", "[tabindex]"]) expect(rule![1]!.split(", ")).toContain(s);
  });
  it("DataTable stack mode is a container query on [data-stack]", () => {
    expect(css).toMatch(/@container \(max-width: 480px\) \{\s*\.x-table-wrap\[data-stack\]/);
    expect(css).toContain("content: attr(data-label)");
  });
});
