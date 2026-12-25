import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const glass = readFileSync(new URL("./glass.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Rules outside any `@media`, and the rules of the first block with this query. */
const everyWidth = glass.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
const media = (query: string): string => new RegExp(String.raw`@media \(${query}\)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}`).exec(glass)?.[1] ?? "";
/** Declarations of every rule whose selector matches. */
const body = (css: string, selector: RegExp): string => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => selector.test(s!.trim())).map(([, , b]) => b).join("\n");

describe("AppShell on the glass material", () => {
  it("frosts the sidebar at every width: as a drawer it lies over the page's text", () => {
    const side = body(everyWidth, /\.x-shell-side(?![\w-]| |\[)/);
    expect(side).toContain("background: var(--x-glass-fill);");
    expect(side).toMatch(/-webkit-backdrop-filter: blur\(var\(--x-glass-blur\)\)/);
    expect(side).toMatch(/[^-]backdrop-filter: blur\(var\(--x-glass-blur\)\)/);
    // Still no glass on glass: the list inside paints nothing of its own, in the drawer either.
    expect(body(everyWidth, /\.x-shell-side :is\(\.settings-nav, \.x-shell-nav\)/)).toContain("background: transparent;");
  });
  it("lays its own base under a sidebar with its own theme: a dark one on a light page turned mid-grey", () => {
    const themed = body(everyWidth, /\.x-shell-side\[data-theme\]$/);
    // The base of the sidebar's theme (tokens.css re-points it per data-theme), then the glass fill over it.
    expect(themed).toMatch(/background: linear-gradient\(var\(--x-glass-fill\), var\(--x-glass-fill\)\), color-mix\(in srgb, var\(--x-glass-base\) \d+%, transparent\);/);
  });
  it("is solid in forced colours, where the blur is off but the browser keeps the alpha of a background", () => {
    // As specific as the `.x-shell-side[data-theme]` rule above it.
    expect(body(media("forced-colors: active"), /^\[data-material="glass"\] \.x-shell \.x-shell-side$/)).toContain("background: Canvas;");
  });
  it("floats the sidebar on wide screens only: the drawer stays flush with the window", () => {
    expect(body(media("min-width: 48rem"), /\.x-shell-side$/)).toMatch(/margin: var\(--x-space-2\);[\s\S]*border-radius: var\(--x-glass-radius-sheet\);/);
    expect(body(everyWidth, /\.x-shell-side(?![\w-]| |\[)/)).not.toMatch(/margin|border-radius/);
  });
  it("dims the page behind the drawer: --bg-0 is transparent here, so the scrim mixes from the base of the picture", () => {
    expect(body(everyWidth, /\.x-shell-backdrop/)).toMatch(/background: color-mix\(in srgb, var\(--x-glass-base\) 70%, transparent\);/);
    // As specific as `.x-shell[data-drawer="lg"] .x-shell-backdrop` in layout.css, which comes first.
    expect(everyWidth).toContain('[data-material="glass"] .x-shell .x-shell-backdrop');
  });
  it("lowers the top bar by the sidebar's inset, only where a sidebar floats beside it", () => {
    const drop = /padding-block-start: var\(--x-space-2\);/;
    // Padding, not a margin: a bar with its own surface still reaches the top of the window.
    expect(body(media("min-width: 48rem"), /\.x-shell:not\(\[data-nav-hidden\], \[data-drawer="lg"\]\) \.x-shell-top/)).toMatch(drop);
    expect(body(media("min-width: 64rem"), /\.x-shell\[data-drawer="lg"\]:not\(\[data-nav-hidden\]\) \.x-shell-top/)).toMatch(drop);
    expect(body(everyWidth, /\.x-shell-top/)).not.toMatch(drop);
  });
  it("fits the capsule in a bar without a title: 38px high, it cut a 46px one, and a 54px one on touch", () => {
    // The bar grows with its contents; the capsule is as high as the bar, with no padding of its own above and below.
    expect(body(everyWidth, /\.x-shell:not\(\[data-titled\]\) \.x-shell-top$/)).toMatch(/height: auto; min-height: var\(--h-header\);/);
    const capsule = body(everyWidth, /\.x-shell:not\(\[data-titled\]\) \.x-shell-actions$/);
    expect(capsule).toContain("align-self: stretch;");
    expect(capsule).toContain("padding-block: 0;");
  });
});

describe("overlays on the glass material", () => {
  const scrim = body(everyWidth, /:is\(\.dialog-backdrop, \.pal-backdrop, \.x-drawer-backdrop\)$/);
  it("dims the page behind a dialog, the palette and a drawer: --x-color-bg is transparent here", () => {
    expect(scrim).toMatch(/background: color-mix\(in srgb, var\(--x-glass-base\) 70%, transparent\);/);
  });
  it("puts no blur on the scrim: the blur of the dialog inside it would see the scrim only, not the page", () => {
    expect(scrim).toMatch(/-webkit-backdrop-filter: none;/);
    expect(scrim).toMatch(/[^-]backdrop-filter: none;/);
  });
});
