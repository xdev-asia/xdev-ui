import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./responsive.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const phone = [...css.matchAll(/@media \(max-width: 639\.98px\)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => m[1]).join("\n");

describe("PaletteTrigger in the top bar on a phone", () => {
  it("is an icon button, so it does not cover the page title", () => {
    expect(phone).toMatch(/\.x-shell-actions > \.x-palette-trigger \{[^}]*flex: none;[^}]*width: 44px;/);
  });
  it("keeps its name for screen readers: the text is clipped, not removed", () => {
    const text = /\.x-shell-actions > \.x-palette-trigger > \.x-palette-trigger-text \{([^}]*)\}/.exec(phone)?.[1] ?? "";
    expect(text).toContain("clip-path: inset(50%);");
    expect(text).not.toContain("display: none");
  });
});
