import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthShell } from "./AuthShell";

describe("AuthShell", () => {
  it("renders the showcase and the form pane", () => {
    const html = renderToStaticMarkup(
      <AuthShell
        brand={<a href="/">ai-router</a>}
        actions={<button type="button">Lang</button>}
        headline="One gateway"
        tagline="Every model"
        footer="© 2026"
      >
        <h1>Sign in</h1>
      </AuthShell>,
    );
    expect(html).toContain('<div class="x-auth"><aside class="x-auth-showcase"><div class="x-auth-art"><div class="x-auth-orbit" aria-hidden="true">');
    expect(html).toContain('<div class="x-auth-pitch"><p class="x-auth-headline">One gateway</p><p class="x-auth-tagline">Every model</p></div>');
    expect(html).toContain('<header class="x-auth-bar"><div class="x-auth-brand"><a href="/">ai-router</a></div><div class="x-auth-actions"><button type="button">Lang</button></div></header>');
    expect(html).toContain('<main class="x-auth-main"><div class="x-auth-form"><h1>Sign in</h1></div></main></div><footer class="x-auth-footer">© 2026</footer></div>');
    expect(html.match(/ai-router/g)).toHaveLength(1);
  });
  it("takes its own art and leaves out empty parts", () => {
    const html = renderToStaticMarkup(
      <AuthShell brand="b" art={<svg role="img" aria-label="Map" />} className="extra">
        form
      </AuthShell>,
    );
    expect(html).toContain('<div class="x-auth extra">');
    expect(html).toContain('<div class="x-auth-art"><svg role="img" aria-label="Map"></svg></div>');
    expect(html).not.toContain("x-auth-orbit");
    expect(html).not.toContain("x-auth-pitch");
    expect(html).not.toContain("x-auth-actions");
    expect(html).not.toContain("<footer");
  });
  it("fills the showcase with a dark backdrop and leaves out the built-in pattern", () => {
    const html = renderToStaticMarkup(
      <AuthShell brand="b" headline="Build on your data" backdrop="/brand/auth-bg.jpg">
        form
      </AuthShell>,
    );
    expect(html).toContain('<div class="x-auth x-auth-backdrop">');
    // The picture is dark on either page theme, so the showcase reads the dark theme's tokens.
    expect(html).toContain(
      '<aside class="x-auth-showcase" data-theme="dark" style="background-image:url(&quot;/brand/auth-bg.jpg&quot;)">',
    );
    expect(html).not.toContain("x-auth-art");
    expect(html).not.toContain("x-auth-orbit");
    expect(html).toContain('<p class="x-auth-headline">Build on your data</p>');
  });
  it("keeps its own art over a backdrop, and a quote in the URL cannot end the CSS string", () => {
    const html = renderToStaticMarkup(
      <AuthShell brand="b" art={<svg aria-hidden="true" />} backdrop={'/a").b{x:y'}>
        form
      </AuthShell>,
    );
    expect(html).toContain('<div class="x-auth-art"><svg aria-hidden="true"></svg></div>');
    expect(html).toContain("background-image:url(&quot;/a\\&quot;).b{x:y&quot;)");
  });
  it("without a backdrop the showcase follows the page theme", () => {
    const html = renderToStaticMarkup(<AuthShell brand="b">form</AuthShell>);
    expect(html).not.toContain("data-theme");
    expect(html).not.toContain("x-auth-backdrop");
    expect(html).not.toContain("style=");
  });
});
