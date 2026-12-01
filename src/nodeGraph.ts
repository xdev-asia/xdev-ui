/** Pure geometry and rules for a node graph editor (`NodeEditor`). No DOM, so tests need none. */
import type { NodeEditorConnection, NodeEditorEdge, NodeEditorNode } from "./components/NodeEditor/NodeEditor";
import { fitScale, type PanZoomState, type Point, type Size } from "./panZoom";

/**
 * Sizes in world px (zoom 1): node width, the header row (icon, title, detail), one port row when a side has more
 * than one port, the snap grid, and the room fit leaves round the nodes.
 */
export const NODE_EDITOR = { w: 240, head: 72, row: 24, grid: 24, pad: 48 } as const;

/** The `dataTransfer` type a palette item sets so `NodeEditor` accepts its drop. */
export const NODE_EDITOR_MIME = "application/x-node-editor";

type Ports = Pick<NodeEditorNode, "inputs" | "outputs">;
type Placed = Ports & Pick<NodeEditorNode, "x" | "y">;

/** `v` on the nearest grid line (24 px by default). */
export function nodeGraphSnap(v: number, grid: number = NODE_EDITOR.grid): number {
  return Math.round(v / grid) * grid + 0; // + 0 turns -0 into 0
}

/** A node's size: the header alone, plus one row per port when a side has more than one. */
export function nodeGraphSize(node: Ports): Size {
  const rows = Math.max(node.inputs.length, node.outputs.length);
  return { w: NODE_EDITOR.w, h: NODE_EDITOR.head + (rows > 1 ? rows * NODE_EDITOR.row : 0) };
}

/**
 * Where a port sits, in world px: inputs on the left edge, outputs on the right. A side with one port has it halfway
 * down; a side with more has one per row under the header. Null when the node has no such port.
 */
export function nodeGraphPort(node: Placed, side: "in" | "out", portId: string): Point | null {
  const list = side === "in" ? node.inputs : node.outputs;
  const i = list.findIndex((p) => p.id === portId);
  if (i < 0) return null;
  const { w, h } = nodeGraphSize(node);
  const y = list.length === 1 ? h / 2 : NODE_EDITOR.head + i * NODE_EDITOR.row + NODE_EDITOR.row / 2;
  return { x: node.x + (side === "in" ? 0 : w), y: node.y + y };
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * A cubic bezier from an output at `a` to an input at `b`, leaving and arriving horizontally. `points` are the start,
 * both control points and the end (the curve stays inside their box); `mid` is the point halfway along it.
 */
export function nodeGraphCurve(a: Point, b: Point): { d: string; mid: Point; points: [Point, Point, Point, Point] } {
  const dx = Math.max(48, Math.abs(b.x - a.x) / 2);
  const c1 = { x: r2(a.x + dx), y: r2(a.y) };
  const c2 = { x: r2(b.x - dx), y: r2(b.y) };
  const s = { x: r2(a.x), y: r2(a.y) };
  const e = { x: r2(b.x), y: r2(b.y) };
  // At t = 0.5 a cubic is (a + 3c1 + 3c2 + b) / 8; with these symmetric control points that is the plain midpoint.
  return { d: `M${s.x} ${s.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${e.x} ${e.y}`, mid: { x: r2((a.x + b.x) / 2), y: r2((a.y + b.y) / 2) }, points: [s, c1, c2, e] };
}

/** The box round every node plus `pad` on each side; all zero without nodes. */
export function nodeGraphBounds(nodes: Placed[], pad: number = NODE_EDITOR.pad): { left: number; top: number; w: number; h: number } {
  if (nodes.length === 0) return { left: 0, top: 0, w: 0, h: 0 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const { w, h } = nodeGraphSize(n);
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + w);
    maxY = Math.max(maxY, n.y + h);
  }
  return { left: minX - pad, top: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
}

/** The view that centres `bounds` in `box`, never above `max` zoom. An empty graph gets zoom 1 with 0, 0 at the padding. */
export function nodeGraphFit(bounds: { left: number; top: number; w: number; h: number }, box: Size, max = 1): PanZoomState {
  if (bounds.w <= 0 || bounds.h <= 0) return { zoom: 1, x: NODE_EDITOR.pad, y: NODE_EDITOR.pad };
  const zoom = Math.min(max, fitScale(bounds, box, { padding: 0, upscale: true }));
  return { zoom, x: (box.w - bounds.w * zoom) / 2 - bounds.left * zoom, y: (box.h - bounds.h * zoom) / 2 - bounds.top * zoom };
}

/** A viewport point (px from its top-left) in world px under `view`. */
export function nodeGraphToWorld(view: PanZoomState, p: Point): Point {
  return { x: (p.x - view.x) / view.zoom, y: (p.y - view.y) / view.zoom };
}

/**
 * The built-in rules: from an output of one node to an input of another (both must exist), and an input takes one
 * edge, so a duplicate or a second edge into a taken input is refused. Outputs may fan out to many inputs.
 */
export function nodeGraphCanConnect(c: NodeEditorConnection, nodes: Array<Ports & { id: string }>, edges: Array<Pick<NodeEditorEdge, "to" | "toPort">>): boolean {
  if (c.from === c.to) return false;
  const from = nodes.find((n) => n.id === c.from);
  const to = nodes.find((n) => n.id === c.to);
  if (!from || !to) return false;
  if (!from.outputs.some((p) => p.id === c.fromPort) || !to.inputs.some((p) => p.id === c.toPort)) return false;
  // A taken input covers the duplicate edge too.
  return !edges.some((e) => e.to === c.to && e.toPort === c.toPort);
}

/** True when `edges` (plus `extra`, the edge about to be added) loop back on themselves. Use it in `canConnect` for a DAG. */
export function nodeGraphHasCycle(edges: Array<Pick<NodeEditorConnection, "from" | "to">>, extra?: Pick<NodeEditorConnection, "from" | "to">): boolean {
  const next = new Map<string, string[]>();
  for (const e of extra ? [...edges, extra] : edges) next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
  const seen = new Map<string, "open" | "done">();
  const visit = (id: string): boolean => {
    const s = seen.get(id);
    if (s) return s === "open";
    seen.set(id, "open");
    for (const to of next.get(id) ?? []) if (visit(to)) return true;
    seen.set(id, "done");
    return false;
  };
  return [...next.keys()].some(visit);
}

/**
 * The input under a dragged connection at `at` (world px): the nearest accepted input within `radius`, else the first
 * accepted input of the node the point is over (the topmost, last drawn). Null when there is none.
 */
export function nodeGraphHitInput(
  nodes: Array<Placed & { id: string }>,
  at: Point,
  radius: number,
  accept: (node: string, port: string) => boolean = () => true,
): { node: string; port: string } | null {
  let best: { node: string; port: string } | null = null;
  let bestD = radius;
  for (const n of nodes) {
    for (const p of n.inputs) {
      const pt = nodeGraphPort(n, "in", p.id)!;
      const d = Math.hypot(pt.x - at.x, pt.y - at.y);
      if (d <= bestD && accept(n.id, p.id)) {
        best = { node: n.id, port: p.id };
        bestD = d;
      }
    }
  }
  if (best) return best;
  for (const n of [...nodes].reverse()) {
    const { w, h } = nodeGraphSize(n);
    if (at.x < n.x || at.x > n.x + w || at.y < n.y || at.y > n.y + h) continue;
    const port = n.inputs.find((p) => accept(n.id, p.id));
    return port ? { node: n.id, port: port.id } : null;
  }
  return null;
}

/** How far an arrow key moves a node: one grid step, four with Shift. Null for other keys. */
export function nodeGraphNudge(key: string, big: boolean, grid: number = NODE_EDITOR.grid): Point | null {
  const s = grid * (big ? 4 : 1);
  if (key === "ArrowLeft") return { x: -s, y: 0 };
  if (key === "ArrowRight") return { x: s, y: 0 };
  if (key === "ArrowUp") return { x: 0, y: -s };
  if (key === "ArrowDown") return { x: 0, y: s };
  return null;
}
