import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TraceWaterfall, traceWaterfallOrder, type TraceWaterfallSpan } from "./TraceWaterfall";

const spans: TraceWaterfallSpan[] = [
  { id: "5", parentId: "1", label: "POST", status: "error", startMs: 900, durationMs: 2000, detail: "sandbox · ConnectTimeout" },
  { id: "1", label: "POST /runs", service: "ai-studio-api", status: "unset", startMs: 0, durationMs: 3000 },
  { id: "3", parentId: "1", label: "chat", status: "ok", startMs: 10, durationMs: 800 },
  { id: "4", parentId: "3", label: "POST", status: "ok", startMs: 12, durationMs: 780 },
  { id: "x", parentId: "missing", label: "orphan", status: "ok", startMs: 50, durationMs: 5 },
];

describe("traceWaterfallOrder", () => {
  it("lists children after their parent, by start time, with depth", () => {
    expect(traceWaterfallOrder(spans).map(({ span, depth }) => `${span.id}:${depth}`)).toEqual(["1:0", "3:1", "4:2", "5:1", "x:0"]);
  });

  it("keeps spans caught in a parent cycle", () => {
    const order = traceWaterfallOrder([
      { id: "a", parentId: "b", label: "a", status: "ok", startMs: 0, durationMs: 1 },
      { id: "b", parentId: "a", label: "b", status: "ok", startMs: 0, durationMs: 1 },
    ]);
    expect(order).toHaveLength(2);
  });
});

describe("TraceWaterfall", () => {
  it("renders an ordered list with a level per row", () => {
    const html = renderToStaticMarkup(<TraceWaterfall spans={spans} />);
    expect(html).toContain('aria-label="Spans"');
    expect(html.match(/<li /g)).toHaveLength(5);
    expect(html).toContain('aria-level="3"');
  });

  it("shows an error in words, reads other states", () => {
    const html = renderToStaticMarkup(<TraceWaterfall spans={spans} labels={{ status: { error: "Lỗi", ok: "Ổn" } }} />);
    expect(html).toContain('<span class="x-trace-status">Lỗi</span>');
    expect(html).toContain('<span class="x-sr-only">Ổn</span>');
    expect(html).toContain("sandbox · ConnectTimeout");
  });

  it("places bars on the shared axis and formats durations", () => {
    const html = renderToStaticMarkup(<TraceWaterfall spans={spans} />);
    expect(html).toContain("left:30%");
    expect(html).toContain("3 s");
    expect(html).toContain("800 ms");
  });

  it("renders buttons only with onSelect and marks the selected row", () => {
    expect(renderToStaticMarkup(<TraceWaterfall spans={spans} />)).not.toContain("<button");
    const html = renderToStaticMarkup(<TraceWaterfall spans={spans} selectedId="5" onSelect={() => {}} />);
    expect(html.match(/<button/g)).toHaveLength(5);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("renders an empty list", () => {
    expect(renderToStaticMarkup(<TraceWaterfall spans={[]} />)).not.toContain("<li");
  });
});
