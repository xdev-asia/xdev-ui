import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ShellTitle } from "./ShellTitle";

describe("ShellTitle", () => {
  it("renders the title as the one h1, after its icon", () => {
    const html = renderToStaticMarkup(<ShellTitle icon="plug" title="Providers" />);
    expect(html).toContain('<h1 class="x-shell-title-text">Providers</h1>');
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.indexOf("x-shell-title-icon")).toBeLessThan(html.indexOf("<h1"));
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("x-shell-title-desc");
    expect(html).not.toContain("x-shell-title-parent");
  });
  it("renders the description under the title", () => {
    const html = renderToStaticMarkup(<ShellTitle icon="plug" title="Providers" description="Manage your provider connections" />);
    expect(html).toContain('<p class="x-shell-title-desc">Manage your provider connections</p>');
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf("x-shell-title-desc"));
    // The description sits under the icon and title row, not beside the icon.
    expect(html.indexOf("x-shell-title-row")).toBeLessThan(html.indexOf("x-shell-title-icon"));
    expect(html.lastIndexOf("</div>", html.indexOf("x-shell-title-desc"))).toBeGreaterThan(html.indexOf("</h1>"));
  });
  it("shows a media node in place of the icon", () => {
    const html = renderToStaticMarkup(<ShellTitle media={<img alt="" src="/openai.svg" />} icon="plug" title="OpenAI" />);
    expect(html).toContain('<img alt="" src="/openai.svg"/>');
    expect(html).not.toContain("<svg");
  });
  it("links back to the parent page before the title", () => {
    const html = renderToStaticMarkup(<ShellTitle parent={{ label: "Providers", href: "#/providers" }} title="OpenAI" />);
    expect(html).toContain('<a class="x-shell-title-parent" href="#/providers">Providers</a>');
    expect(html.indexOf("x-shell-title-parent")).toBeLessThan(html.indexOf("<h1"));
    expect(html).toContain('<nav aria-label="Providers / OpenAI"');
  });
  it("names the trail with the given label", () => {
    const html = renderToStaticMarkup(<ShellTitle parent={{ label: "Providers", href: "#/providers" }} title="OpenAI" labels={{ trail: "Đường dẫn" }} />);
    expect(html).toContain('<nav aria-label="Đường dẫn"');
  });

  describe("a title with a parent", () => {
    const css = readFileSync(new URL("../../styles/layout.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const rule = (from: string, selector: string): string => from.slice(from.indexOf(`${selector} {`)).match(/\{([^}]*)\}/)?.[1] ?? "";
    const wide = css.slice(css.indexOf(".x-shell-title {"));
    const narrow = css.slice(css.indexOf("@container (max-width: 22rem)"));

    it("cuts the parent before the page's own name", () => {
      const parent = rule(wide, ".x-shell-title-parent");
      expect(parent).toMatch(/flex: 0 9999 auto;/);
      expect(parent).toMatch(/min-width: 0;[^}]*white-space: nowrap;[^}]*overflow: hidden;[^}]*text-overflow: ellipsis;/);
      // The name leaves the parent 4rem, so the link never shrinks to nothing.
      expect(rule(wide, ".x-shell-title-parent ~ .x-shell-title-body")).toMatch(/max-width: calc\(100% - 4rem - /);
    });
    it("puts the parent on the line of the name, not between the name and the description", () => {
      const lg = css.slice(css.indexOf(".x-shell-title-desc { display: block; }"));
      expect(rule(lg, ".x-shell-title:has(.x-shell-title-desc) > .x-shell-title-parent")).toMatch(/align-self: flex-start; line-height: var\(--x-space-8\);/);
      expect(rule(lg, ".x-shell-title:has(.x-shell-title-desc) > .x-shell-title-sep")).toMatch(/align-self: flex-start;/);
    });
    it("gives the name a line of its own where the bar is short of room", () => {
      expect(rule(css, ".x-shell-heading")).toContain("container-type: inline-size;");
      expect(rule(narrow, ".x-shell-title:has(> .x-shell-title-parent)")).toContain("flex-wrap: wrap;");
      expect(rule(narrow, ".x-shell-title-parent ~ .x-shell-title-body")).toMatch(/flex: 1 0 100%;[^}]*max-width: 100%;/);
      expect(rule(narrow, ".x-shell-title-parent ~ .x-shell-title-body .x-shell-title-desc")).toContain("display: none;");
    });
  });

  it("lets a long title take two smaller lines on a phone instead of cutting it", () => {
    const css = readFileSync(new URL("../../styles/layout.css", import.meta.url), "utf8");
    const phone = css.match(/@media \(max-width: 639\.98px\)[^{]*\{\s*\.x-shell-title-text \{([^}]*)\}/)?.[1] ?? "";
    expect(phone).toMatch(/white-space: normal;/);
    expect(phone).toMatch(/-webkit-line-clamp: 2;/);
    expect(phone).toMatch(/font-size: 18px;/);
  });
});
