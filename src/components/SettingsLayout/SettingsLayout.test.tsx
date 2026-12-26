import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SettingsLayout } from "./SettingsLayout";

describe("SettingsLayout", () => {
  it("is one column of settings without a preview", () => {
    const html = renderToStaticMarkup(<SettingsLayout>rows</SettingsLayout>);
    expect(html).toContain('<div class="x-settings-layout-main">rows</div>');
    expect(html).not.toContain("data-preview");
    expect(html).not.toContain("<figure");
  });
  it("puts the preview after the settings, in a figure its caption names", () => {
    const html = renderToStaticMarkup(
      <SettingsLayout preview={<p>Sample</p>} previewLabel="Example: asks first">
        rows
      </SettingsLayout>,
    );
    expect(html).toContain("data-preview");
    expect(html.indexOf("rows")).toBeLessThan(html.indexOf("<figure"));
    expect(html).toMatch(/<figcaption[^>]*>Example: asks first<\/figcaption>/);
    expect(html).toContain("<p>Sample</p>");
  });
  it("keeps the controls inside a preview out of reach: they do nothing", () => {
    const html = renderToStaticMarkup(
      <SettingsLayout preview={<button type="button">Send</button>} previewLabel="Example">
        rows
      </SettingsLayout>,
    );
    expect(html).toMatch(/<div class="x-settings-layout-sample" inert="">\s*<button/);
  });
  it("passes className and attributes to the root", () => {
    const html = renderToStaticMarkup(
      <SettingsLayout className="mine" id="s">
        rows
      </SettingsLayout>,
    );
    expect(html).toMatch(/<div (id="s" )?class="x-settings-layout mine"( id="s")?>/);
  });
});
