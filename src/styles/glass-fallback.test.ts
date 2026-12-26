import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8");

/** The text of each `@media (<query>) { ... }` block, matched by brace depth. */
function mediaBlocks(source: string, query: string): string[] {
  const out: string[] = [];
  let at = source.indexOf(`@media (${query})`);
  while (at !== -1) {
    const open = source.indexOf("{", at);
    let depth = 0;
    let i = open;
    for (; i < source.length; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}" && --depth === 0) break;
    }
    out.push(source.slice(open + 1, i));
    at = source.indexOf(`@media (${query})`, i);
  }
  return out;
}

describe("glass material falls back to solid surfaces", () => {
  it("every token value is real CSS: no unresolved {name} reference", () => {
    // "{bg-2 }" (with a space) once shipped verbatim, so --x-glass-fill was invalid and the glass went transparent.
    const values = [...css("tokens.css").matchAll(/^\s*--[\w-]+:\s*([^;]*);/gm)].map((m) => m[1]);
    expect(values.length).toBeGreaterThan(100);
    expect(values.filter((v) => /[{}]/.test(v ?? ""))).toEqual([]);
  });

  it("the solid fill under the fallbacks points at a surface token", () => {
    // Forced colours too: the browser swaps the colour of a background but keeps its alpha, so a dialog, with its blur
    // off, stayed half see-through over the page.
    for (const q of ["prefers-reduced-transparency: reduce", "prefers-contrast: more", "forced-colors: active"]) {
      const fills = mediaBlocks(css("tokens.css"), q).flatMap((b) => [...b.matchAll(/--x-glass-fill:\s*([^;]+);/g)].map((m) => m[1]));
      expect(fills.length, q).toBeGreaterThan(0);
      for (const f of fills) expect(f, q).toBe("var(--bg-2)");
    }
  });

  it("turning the blur off beats the more specific glass rules", () => {
    // `[data-material] :is(...)` is (0,2,0); the fallback `[data-material] *` is (0,1,0), so it needs !important.
    for (const q of ["prefers-reduced-transparency: reduce", "prefers-contrast: more", "forced-colors: active"]) {
      const block = mediaBlocks(css("glass.css"), q).join("\n");
      expect(block, q).toMatch(/\[data-material="glass"\] \* \{[^}]*backdrop-filter: none !important/);
      expect(block, q).toMatch(/-webkit-backdrop-filter: none !important/);
    }
  });
});
