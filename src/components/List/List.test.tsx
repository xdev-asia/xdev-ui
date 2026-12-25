import { useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { List } from "./List";
import { useRowTravel } from "./useRowTravel";

describe("List", () => {
  it("is a plain ul with the row gap by default", () => {
    expect(renderToStaticMarkup(<List><li>a</li></List>)).toBe('<ul class="x-list"><li>a</li></ul>');
  });
  it("takes ordered, a gap and attributes", () => {
    const html = renderToStaticMarkup(<List ordered gap={2} aria-label="Steps" className="c"><li>a</li></List>);
    expect(html).toBe('<ol aria-label="Steps" class="x-list c" data-gap="2"><li>a</li></ol>');
  });
});

describe("useRowTravel", () => {
  it("renders on the server without a trace", () => {
    function Rows() {
      const ref = useRef<HTMLUListElement>(null);
      useRowTravel(ref);
      return <ul ref={ref}><li>a</li></ul>;
    }
    expect(renderToStaticMarkup(<Rows />)).toBe("<ul><li>a</li></ul>");
  });
});
