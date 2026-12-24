import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f: string): string => readFileSync(join(root, f), "utf8");
const css = read("src/styles/languages.css").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => ({ sel: sel!.trim(), body: body!.trim() }));
const fontOf = (lang: string): string => rules.find((r) => r.sel.includes(`:lang(${lang})`) && r.body.startsWith("--font-body"))?.body ?? "";

describe("languages.css", () => {
  it("is exported, copied to dist and left out of styles.css", () => {
    const pkg = JSON.parse(read("package.json")) as { exports: Record<string, unknown> };
    expect(pkg.exports["./languages.css"]).toEqual({ "xdev-source": "./src/styles/languages.css", default: "./dist/languages.css" });
    expect(read("scripts/postbuild.mjs")).toContain('copy("src/styles/languages.css", "dist")');
    expect(read("src/styles/index.css")).not.toContain("languages.css");
  });
  it("names a font for each language, and both forms of Chinese under their region tags too", () => {
    const want = { th: "Thai Looped", km: "Khmer", ar: "Arabic", hi: "Devanagari", ko: "KR", ja: "JP", "zh-Hans": "SC", "zh-CN": "SC", "zh-SG": "SC", "zh-Hant": "TC", "zh-TW": "TC", "zh-HK": "TC", "zh-MO": "TC" };
    for (const [lang, name] of Object.entries(want)) expect(fontOf(lang), lang).toContain(`"Noto Sans ${name}"`);
  });
  it("never sets font-family in a :lang() rule, so codes keep the mono font", () => {
    for (const r of rules.filter((x) => x.sel.includes(":lang("))) expect(r.body, r.sel).not.toMatch(/(^|[;\s])font(-family)?:/);
  });
  it("draws Latin and Vietnamese names on Chinese and Japanese pages in one font, and leaves “ ” … to the Han font", () => {
    for (const lang of ["zh-Hans", "zh-Hant", "ja"]) expect(fontOf(lang), lang).toMatch(/^--font-body: "Roboto for Han", "Noto Sans/);
    const ranges = rules.filter((r) => r.sel === "@font-face").flatMap((r) => [...r.body.matchAll(/U\+([0-9A-F]+)(?:-([0-9A-F]+))?/g)].map((m) => [parseInt(m[1]!, 16), parseInt(m[2] ?? m[1]!, 16)] as const));
    const has = (c: string): boolean => ranges.some(([a, b]) => c.codePointAt(0)! >= a && c.codePointAt(0)! <= b);
    for (const c of "NguyễnHữuPhướcĐặngThuỵ₫") expect(has(c), c).toBe(true);
    for (const c of "“”‘’…—·") expect(has(c), c).toBe(false);
  });
  it("keeps the sign-in headline at 1.3, so Vietnamese marks clear the line above", () => {
    expect(read("src/styles/layout.css")).toMatch(/\.x-auth-headline \{[^}]*line-height: 1\.3;/);
  });
});
