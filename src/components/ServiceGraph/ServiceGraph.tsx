import type { CSSProperties, JSX } from "react";
import { cx } from "../../internal/cx";

/** Size of a node box, and the gaps between columns and rows, in px. */
export const SERVICE_NODE = { w: 200, h: 56 } as const;
const COL_GAP = 96;
const ROW_GAP = 24;
const PAD = 8;

export type ServiceGraphTone = "danger" | "warn";

export interface ServiceGraphNode {
  id: string;
  /** Service or destination name ("ai-studio-api", "sandbox"). */
  label: string;
  /** What it is, in words ("Service", "Database", "LLM"). Shown under the label. */
  kind?: string;
  /** One line of numbers ("12 calls · 1 failed"). The state is said here too, not only by colour. */
  detail?: string;
  /** Failures: the border turns amber or red, and `labels.tone` is read after the label. */
  tone?: ServiceGraphTone;
}

export interface ServiceGraphEdge {
  source: string;
  target: string;
  /** Number of calls: the line grows from 1.5px to 4px. */
  calls?: number;
  /** Text for the edge in the list ("3 calls, 1 failed"). */
  detail?: string;
  tone?: ServiceGraphTone;
}

export interface ServiceGraphLabels {
  /** Names the list of calls for screen readers. */
  edges: string;
  /** Words read for a node's or an edge's tone. */
  tone: Record<ServiceGraphTone, string>;
  /** Joins source and target in the list ("calls"). */
  calls: string;
}

const DEFAULT_LABELS: ServiceGraphLabels = {
  edges: "Calls between services",
  tone: { danger: "Failed", warn: "Degraded" },
  calls: "calls",
};

export interface ServiceGraphProps {
  nodes: ServiceGraphNode[];
  edges: ServiceGraphEdge[];
  /** Accessible name of the graph. */
  label: string;
  /** The highlighted node; its edges stay strong and the others fade. */
  selectedId?: string | null;
  /** Given, nodes are buttons; pressing the selected one again passes `null`. */
  onSelect?: (id: string | null) => void;
  labels?: Partial<Omit<ServiceGraphLabels, "tone">> & { tone?: Partial<ServiceGraphLabels["tone"]> };
  className?: string;
}

export interface ServiceGraphPlacement {
  x: number;
  y: number;
  column: number;
}

/**
 * Columns by longest path from a node nobody calls, so every call that is not part of a cycle goes left to right.
 * Within a column, nodes keep their order in `nodes`. Positions are the top-left corner of each box, in px.
 */
export function serviceGraphLayout(nodes: ServiceGraphNode[], edges: ServiceGraphEdge[]): Map<string, ServiceGraphPlacement> {
  const ids = new Set(nodes.map((n) => n.id));
  const out = new Map<string, string[]>();
  const indegree = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  for (const e of edges) {
    if (!ids.has(e.source) || !ids.has(e.target) || e.source === e.target) continue;
    out.set(e.source, [...(out.get(e.source) ?? []), e.target]);
    indegree.set(e.target, (indegree.get(e.target) ?? 0) + 1);
  }
  const column = new Map<string, number>();
  // Kahn's order; what is left over sits in a cycle and keeps the column it reached.
  const queue = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  for (const id of queue) column.set(id, 0);
  const left = new Map(indegree);
  while (queue.length) {
    const id = queue.shift() as string;
    for (const t of out.get(id) ?? []) {
      column.set(t, Math.max(column.get(t) ?? 0, (column.get(id) ?? 0) + 1));
      left.set(t, (left.get(t) ?? 1) - 1);
      if (left.get(t) === 0) queue.push(t);
    }
  }
  const rows = new Map<number, number>();
  const placed = new Map<string, ServiceGraphPlacement>();
  for (const n of nodes) {
    const c = column.get(n.id) ?? 0;
    const r = rows.get(c) ?? 0;
    rows.set(c, r + 1);
    placed.set(n.id, { column: c, x: PAD + c * (SERVICE_NODE.w + COL_GAP), y: PAD + r * (SERVICE_NODE.h + ROW_GAP) });
  }
  return placed;
}

function edgePath(a: ServiceGraphPlacement, b: ServiceGraphPlacement): string {
  const y1 = a.y + SERVICE_NODE.h / 2;
  const y2 = b.y + SERVICE_NODE.h / 2;
  if (b.column > a.column) {
    const x1 = a.x + SERVICE_NODE.w;
    const x2 = b.x;
    const mid = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
  }
  // Back or same-column call (a cycle): leave from the bottom and loop under the boxes.
  const x1 = a.x + SERVICE_NODE.w / 2;
  const x2 = b.x + SERVICE_NODE.w / 2;
  const yb = Math.max(a.y, b.y) + SERVICE_NODE.h + ROW_GAP;
  return `M ${x1} ${a.y + SERVICE_NODE.h} C ${x1} ${yb}, ${x2} ${yb}, ${x2} ${b.y + SERVICE_NODE.h}`;
}

function strokeWidth(calls: number | undefined, max: number): number {
  if (!calls || max <= 1) return 1.5;
  return 1.5 + (2.5 * Math.log(calls)) / Math.log(max);
}

export function ServiceGraph({ nodes, edges, label, selectedId, onSelect, labels, className }: ServiceGraphProps): JSX.Element {
  const l: ServiceGraphLabels = { ...DEFAULT_LABELS, ...labels, tone: { ...DEFAULT_LABELS.tone, ...labels?.tone } };
  const placed = serviceGraphLayout(nodes, edges);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const visible = edges.filter((e) => placed.has(e.source) && placed.has(e.target) && e.source !== e.target);
  const maxCalls = Math.max(1, ...visible.map((e) => e.calls ?? 1));
  let width = 0;
  let height = 0;
  for (const p of placed.values()) {
    width = Math.max(width, p.x + SERVICE_NODE.w + PAD);
    height = Math.max(height, p.y + SERVICE_NODE.h + PAD);
  }
  const hasBack = visible.some((e) => (placed.get(e.target)?.column ?? 0) <= (placed.get(e.source)?.column ?? 0));
  if (hasBack) height += ROW_GAP;
  const touches = (e: ServiceGraphEdge) => !selectedId || e.source === selectedId || e.target === selectedId;
  const canvas: CSSProperties = { width, height };

  return (
    <figure className={cx("x-service-graph", className)} aria-label={label}>
      <div className="x-service-graph-scroll">
        <div className="x-service-graph-canvas" style={canvas}>
          <svg className="x-service-graph-edges" width={width} height={height} aria-hidden="true">
            {visible.map((e) => (
              <path
                key={`${e.source}>${e.target}`}
                d={edgePath(placed.get(e.source) as ServiceGraphPlacement, placed.get(e.target) as ServiceGraphPlacement)}
                className="x-service-graph-edge"
                data-tone={e.tone}
                data-dim={touches(e) ? undefined : ""}
                strokeWidth={strokeWidth(e.calls, maxCalls)}
              />
            ))}
          </svg>
          {nodes.map((n) => {
            const p = placed.get(n.id) as ServiceGraphPlacement;
            const style: CSSProperties = { left: p.x, top: p.y, width: SERVICE_NODE.w, height: SERVICE_NODE.h };
            const body = (
              <>
                <span className="x-service-graph-name">{n.label}</span>
                {n.tone ? <span className="x-sr-only">{l.tone[n.tone]}</span> : null}
                {n.kind || n.detail ? (
                  <span className="x-service-graph-detail">{[n.kind, n.detail].filter(Boolean).join(" · ")}</span>
                ) : null}
              </>
            );
            return onSelect ? (
              <button
                key={n.id}
                type="button"
                className="x-service-graph-node"
                data-tone={n.tone}
                aria-pressed={selectedId === n.id}
                style={style}
                onClick={() => onSelect(selectedId === n.id ? null : n.id)}
              >
                {body}
              </button>
            ) : (
              <div key={n.id} className="x-service-graph-node" data-tone={n.tone} style={style}>
                {body}
              </div>
            );
          })}
        </div>
      </div>
      <ul className="x-service-graph-list" aria-label={l.edges}>
        {visible.map((e) => (
          <li key={`${e.source}>${e.target}`} data-tone={e.tone} data-dim={touches(e) ? undefined : ""}>
            <span className="x-service-graph-list-pair">
              {byId.get(e.source)?.label} → {byId.get(e.target)?.label}
            </span>
            <span className="x-service-graph-list-detail">
              {[e.detail ?? (e.calls != null ? `${e.calls} ${l.calls}` : ""), e.tone ? l.tone[e.tone] : ""]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
