import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ServiceGraph, serviceGraphLayout, type ServiceGraphEdge, type ServiceGraphNode } from "./ServiceGraph";

const nodes: ServiceGraphNode[] = [
  { id: "api", label: "ai-studio-api", kind: "Service", detail: "1 request" },
  { id: "worker", label: "ai-studio-worker", kind: "Service" },
  { id: "pg", label: "postgresql", kind: "Database" },
  { id: "sandbox", label: "sandbox", kind: "HTTP", detail: "1 call · 1 failed", tone: "danger" },
];
const edges: ServiceGraphEdge[] = [
  { source: "api", target: "worker", calls: 1 },
  { source: "worker", target: "pg", calls: 12 },
  { source: "api", target: "pg", calls: 30 },
  { source: "api", target: "sandbox", calls: 1, detail: "1 call, 1 failed", tone: "danger" },
];

describe("serviceGraphLayout", () => {
  it("puts each node one column past its longest caller chain", () => {
    const p = serviceGraphLayout(nodes, edges);
    expect(p.get("api")?.column).toBe(0);
    expect(p.get("worker")?.column).toBe(1);
    expect(p.get("sandbox")?.column).toBe(1);
    // Called by api (column 0) and by worker (column 1): goes after the later one.
    expect(p.get("pg")?.column).toBe(2);
  });

  it("keeps every node of a cycle and ignores edges to unknown nodes", () => {
    const p = serviceGraphLayout(
      [{ id: "a", label: "a" }, { id: "b", label: "b" }],
      [{ source: "a", target: "b" }, { source: "b", target: "a" }, { source: "a", target: "ghost" }],
    );
    expect(p.size).toBe(2);
  });
});

describe("ServiceGraph", () => {
  it("names the figure and lists every call in words", () => {
    const html = renderToStaticMarkup(<ServiceGraph label="Topology" nodes={nodes} edges={edges} />);
    expect(html).toContain('aria-label="Topology"');
    expect(html.match(/<li[ >]/g)).toHaveLength(4);
    expect(html).toContain("ai-studio-api → sandbox");
    expect(html).toContain("1 call, 1 failed · Failed");
    expect(html.match(/class="x-service-graph-edge"/g)).toHaveLength(4);
  });

  it("says a node's failure in words, not only by colour", () => {
    const html = renderToStaticMarkup(<ServiceGraph label="T" nodes={nodes} edges={edges} labels={{ tone: { danger: "Lỗi" } }} />);
    expect(html).toMatch(/sandbox<\/span><span class="x-sr-only">Lỗi<\/span>/);
    expect(html).toContain("HTTP · 1 call · 1 failed");
  });

  it("renders buttons only with onSelect, marks the selected one and fades other calls", () => {
    expect(renderToStaticMarkup(<ServiceGraph label="T" nodes={nodes} edges={edges} />)).not.toContain("<button");
    const html = renderToStaticMarkup(
      <ServiceGraph label="T" nodes={nodes} edges={edges} selectedId="sandbox" onSelect={() => {}} />,
    );
    expect(html.match(/<button/g)).toHaveLength(4);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    // Three of the four calls do not touch sandbox: faded in the picture and in the list.
    expect(html.match(/data-dim=""/g)).toHaveLength(6);
  });

  it("renders an empty graph without failing", () => {
    const html = renderToStaticMarkup(<ServiceGraph label="Empty" nodes={[]} edges={[]} />);
    expect(html).toContain('aria-label="Empty"');
    expect(html).not.toContain("<li");
  });
});
