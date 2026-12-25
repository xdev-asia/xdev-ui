import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecordHeader } from "./RecordHeader";

describe("RecordHeader", () => {
  it("names the section with the record's name and keeps the code beside it, out of translation", () => {
    const html = renderToStaticMarkup(<RecordHeader name="Lan Trần" code="C-000412" />);
    const id = /aria-labelledby="([^"]+)"/.exec(html)![1];
    expect(html).toContain(`<h2 class="x-record-name" id="${id}">Lan Trần</h2>`);
    expect(html).toContain('<span class="x-record-code" translate="no">C-000412</span>');
    for (const part of ["finder", "avatar", "facts", "alerts", "end"]) expect(html, part).not.toContain(`x-record-${part}`);
  });
  it("writes facts as a description list and draws the parts in reading order", () => {
    const html = renderToStaticMarkup(
      <RecordHeader name="Lan" code="C-1" headingLevel={1} avatar finder={<i>find</i>} facts={[{ term: "Phone", value: "0900" }]} alerts={<b>Credit hold</b>} end={<u>open</u>} />,
    );
    expect(html).toContain("<h1");
    expect(html).toContain("<dt>Phone</dt><dd>0900</dd>");
    const at = ["find", "Lan</h1>", "Phone", "Credit hold", "open"].map((s) => html.indexOf(s));
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(html).toContain('class="x-record-avatar" aria-hidden="true"');
  });
});
