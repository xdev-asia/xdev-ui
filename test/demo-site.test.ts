// The site is served at xdev.asia/ui/ (built by the xdev-asia/site repository); ui.xdev.asia only forwards there.
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { fontCss, localFonts } from "../scripts/demo-fonts.mjs";
import { PATHS, forwardPage } from "../scripts/forward-site.mjs";

describe("localFonts", () => {
  it("points a page at the site's own fonts and drops the Google preconnect", () => {
    const html = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400&display=swap">';
    expect(localFonts(html, "./fonts/fonts.css").trim()).toBe('<link rel="stylesheet" href="./fonts/fonts.css">');
  });
  it("points an @import at them, quoted or not", () => {
    for (const [a, b] of [['@import"', '";'], ["@import url(", ");"]]) {
      expect(localFonts(`${a}https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&family=JetBrains+Mono:wght@400&display=swap${b}a{}`, "../fonts/fonts.css")).toBe(`${a}../fonts/fonts.css${b}a{}`);
    }
  });
  it("names a variable font as the tokens do", () => {
    expect(fontCss("@font-face{font-family:'Roboto Variable';src:url(./files/a.woff2)}")).toBe("@font-face{font-family:'Roboto';src:url(./files/a.woff2)}");
  });
});

/** Where the page's script sends a visitor who opened `url`. */
function follow(html: string, url: string): string {
  let to = "";
  const { pathname, search, hash } = new URL(url);
  runInNewContext(/<script>([\s\S]*?)<\/script>/.exec(html)![1]!, { location: { pathname, search, hash, replace: (u: string) => (to = u) } });
  return to;
}

describe("forwardPage", () => {
  it("keeps the path, the query and the fragment", () => {
    expect(follow(forwardPage(), "https://ui.xdev.asia/storybook/?path=/docs/overview--docs")).toBe("https://xdev.asia/ui/storybook/?path=/docs/overview--docs");
    expect(follow(forwardPage(), "https://ui.xdev.asia/showcase/admin/#/devices")).toBe("https://xdev.asia/ui/showcase/admin/#/devices");
    expect(follow(forwardPage(), "https://ui.xdev.asia/")).toBe("https://xdev.asia/ui/");
  });
  it("never leaves xdev.asia, whatever the path", () => {
    expect(new URL(follow(forwardPage(), "https://ui.xdev.asia//example.com/x")).host).toBe("xdev.asia");
  });
  it("forwards the known pages without script too", () => {
    expect(PATHS).toEqual(["", "storybook/", "showcase/admin/", "showcase/portal/", "showcase/studio/"]);
    for (const p of PATHS) expect(forwardPage(p)).toContain(`<noscript><meta http-equiv="refresh" content="0; url=https://xdev.asia/ui/${p}" /></noscript>`);
  });
});
