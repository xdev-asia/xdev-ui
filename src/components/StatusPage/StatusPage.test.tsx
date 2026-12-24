import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STATUS_KINDS, StatusPage, statusPageCopy } from "./StatusPage";

describe("StatusPage", () => {
  it("draws each kind its own picture, hidden from assistive tech", () => {
    const art = STATUS_KINDS.map((kind) => /<svg.*<\/svg>/.exec(renderToStaticMarkup(<StatusPage kind={kind} />))?.[0]);
    expect(new Set(art).size).toBe(STATUS_KINDS.length);
    for (const a of art) expect(a).toContain('aria-hidden="true"');
  });
  it("says what happened in one h1, in en and vi, without the number", () => {
    for (const locale of ["en", "vi"] as const)
      for (const kind of STATUS_KINDS) {
        const { title, hint } = statusPageCopy[locale].text[kind];
        const html = renderToStaticMarkup(<StatusPage kind={kind} locale={locale} />);
        expect(html).toContain(`<h1 class="x-status-title">${title}</h1>`);
        expect(html.match(/<h1/g)).toHaveLength(1);
        expect(title + hint).not.toMatch(/\d|!/);
      }
  });
  it("shows the code in the details, another one on request, none when offline", () => {
    expect(renderToStaticMarkup(<StatusPage kind="500" />)).toContain("<dd>500</dd>");
    expect(renderToStaticMarkup(<StatusPage kind="500" code="502" />)).toContain("<dd>502</dd>");
    expect(renderToStaticMarkup(<StatusPage kind="500" code={null} />)).not.toContain("<dl");
    expect(renderToStaticMarkup(<StatusPage kind="offline" />)).not.toContain("<dl");
  });
  it("gives support the time and a request ID that can be copied", () => {
    const html = renderToStaticMarkup(<StatusPage kind="500" locale="vi" time="17:05" reference="ab-12" />);
    expect(html).toContain("<dt>Mã yêu cầu</dt>");
    expect(html).toContain('<span class="x-status-ref">ab-12</span>');
    expect(html).toContain("Sao chép");
    expect(html).toContain("<dd>17:05</dd>");
  });
  it("takes its own texts, heading level and no picture", () => {
    const html = renderToStaticMarkup(<StatusPage kind="503" title="Closed" hint="Back at 22:30." headingLevel={2} art={false} labels={{ code: "Code" }} actions={<button type="button">Go</button>} />);
    expect(html).toContain('<h2 class="x-status-title">Closed</h2><p class="x-status-hint">Back at 22:30.</p><div class="x-status-actions">');
    expect(html).toContain("<dt>Code</dt>");
    expect(html).not.toContain("<svg");
  });
});
