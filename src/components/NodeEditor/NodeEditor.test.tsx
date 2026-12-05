import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NodeEditor, type NodeEditorEdge, type NodeEditorNode } from "./NodeEditor";

const nodes: NodeEditorNode[] = [
  { id: "topic", x: 0, y: 0, title: "Topic", detail: "Done: AI chips", icon: "sparkle", state: "done", inputs: [], outputs: [{ id: "out" }] },
  { id: "check", x: 312, y: 0, title: "Topic is new", inputs: [{ id: "in" }], outputs: [{ id: "yes", label: "yes" }, { id: "no", label: "no" }] },
  { id: "script", x: 624, y: 0, title: "Script", detail: "Running · 12s", state: "running", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "voice", x: 936, y: 0, title: "Voice", detail: "Pick a voice", invalid: true, inputs: [{ id: "in" }], outputs: [] },
];
const edges: NodeEditorEdge[] = [
  { id: "e1", from: "topic", fromPort: "out", to: "check", toPort: "in" },
  { id: "e2", from: "check", fromPort: "yes", to: "script", toPort: "in" },
  { id: "e3", from: "script", fromPort: "out", to: "voice", toPort: "in" },
  { id: "gone", from: "script", fromPort: "out", to: "missing", toPort: "in" },
];
const render = (over: Partial<Parameters<typeof NodeEditor>[0]> = {}) =>
  renderToStaticMarkup(<NodeEditor label="Workflow" nodes={nodes} edges={edges} onSelect={() => {}} onDelete={() => {}} {...over} />);

describe("NodeEditor", () => {
  const html = render();

  it("is a named canvas with every node in words, its state on the node and in a dot", () => {
    expect(html).toContain('aria-label="Workflow"');
    for (const t of ["Topic", "Done: AI chips", "Topic is new", "Running · 12s", "Pick a voice"]) expect(html).toContain(t);
    expect(html).toContain('data-state="done"');
    expect(html).toContain('data-state="running"');
    expect(html).toContain("data-invalid");
    expect(html).toContain('class="ws-dot ws-pulse x-nodeeditor-dot" data-state="working"');
    expect(html.match(/class="x-nodeeditor-card" role="button" tabindex="0"/g)).toHaveLength(4);
  });

  it("makes ports named buttons and labels the ports of a side that has several", () => {
    expect(html).toContain('aria-label="Connect from Topic output"');
    expect(html).toContain('aria-label="Connect from Topic is new yes"');
    expect(html).toContain('aria-label="Connect to Script input"');
    expect(html.match(/class="x-nodeeditor-port-label"/g)).toHaveLength(2);
    // Inputs wait outside the Tab order until a connection starts.
    expect(html).toMatch(/data-side="in"[^>]*aria-disabled="true" tabindex="-1"/);
  });

  it("draws one curve and one focusable hit path per edge, skips edges to missing nodes, and moves the running ones", () => {
    expect(html.match(/class="x-nodeeditor-edge"/g)).toHaveLength(3);
    expect(html.match(/class="x-nodeeditor-edge-hit" d="M[\d.-]+ [\d.-]+C[^"]+" role="button" tabindex="0"/g)).toHaveLength(3);
    expect(html).toContain('aria-label="Connection from Topic is new yes to Script input"');
    expect(html.match(/data-running=""/g)).toHaveLength(2);
  });

  it("marks the selected node, and shows a delete button on a selected edge", () => {
    expect(render({ selected: "script" })).toMatch(/data-state="running" data-selected=""/);
    expect(html).not.toContain("Delete connection");
    const edge = render({ selected: "e2" });
    expect(edge).toContain('aria-label="Delete connection"');
    expect(edge).toMatch(/<g data-selected=""/);
  });

  it("read-only: nodes still select, ports are not buttons and edges have no delete button", () => {
    const ro = render({ readOnly: true, selected: "e2" });
    expect(ro).toContain("data-readonly");
    expect(ro).not.toContain("Connect from");
    expect(ro).not.toContain("Delete connection");
    expect(ro).toMatch(/<span class="x-nodeeditor-port" data-side="out"/);
    expect(ro.match(/class="x-nodeeditor-card" role="button"/g)).toHaveLength(4);
  });

  it("has zoom in, zoom out and fit controls and an empty live region, translatable", () => {
    for (const l of ["Zoom in", "Zoom out", "Fit to view"]) expect(html).toContain(`aria-label="${l}"`);
    expect(html).toContain('<span class="x-sr-only" role="status"></span>');
    const vi = render({ labels: { zoomIn: "Phóng to", connectFrom: (p, n) => `Nối từ ${p} của ${n}`, output: "đầu ra" } });
    expect(vi).toContain('aria-label="Phóng to"');
    expect(vi).toContain('aria-label="Nối từ đầu ra của Topic"');
  });

  it("renders an empty canvas", () => {
    const empty = renderToStaticMarkup(<NodeEditor label="Workflow" nodes={[]} edges={[]} />);
    expect(empty).toContain("x-nodeeditor-world");
    expect(empty).not.toContain(`class="x-nodeeditor-node"`);
  });
});
