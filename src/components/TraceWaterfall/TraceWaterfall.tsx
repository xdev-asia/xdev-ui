import type { CSSProperties, JSX, ReactNode } from "react";
import { cx } from "../../internal/cx";

export type TraceSpanStatus = "ok" | "error" | "unset";

export interface TraceWaterfallSpan {
  id: string;
  /** The span that started this one. A missing or unknown parent puts the span at the top level. */
  parentId?: string | null;
  label: ReactNode;
  /** Which service ran it ("ai-studio-api"). Shown in quiet text before the label. */
  service?: string;
  status: TraceSpanStatus;
  /** Start, in ms from the start of the trace. */
  startMs: number;
  durationMs: number;
  /** One line under the label ("sandbox · ConnectTimeout"). */
  detail?: string;
}

export interface TraceWaterfallLabels {
  /** Names the list for screen readers. */
  list: string;
  /** Word for each status. `error` is also shown on screen; the others are read only. */
  status: Record<TraceSpanStatus, string>;
  /** Formats a duration ("850 ms", "1.2 s"). */
  duration: (ms: number) => string;
}

const DEFAULT_LABELS: TraceWaterfallLabels = {
  list: "Spans",
  status: { ok: "OK", error: "Error", unset: "Completed" },
  duration: (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${Math.round(ms / 100) / 10} s`),
};

export interface TraceWaterfallProps {
  spans: TraceWaterfallSpan[];
  /** Width of the time axis. Default: the end of the last span. */
  totalMs?: number;
  selectedId?: string | null;
  /** Given, rows are buttons; pressing the selected one again passes `null`. */
  onSelect?: (id: string | null) => void;
  labels?: Partial<Omit<TraceWaterfallLabels, "status">> & { status?: Partial<TraceWaterfallLabels["status"]> };
  className?: string;
}

/** Depth-first order with each span's depth: children follow their parent, each group sorted by start. */
export function traceWaterfallOrder(spans: TraceWaterfallSpan[]): Array<{ span: TraceWaterfallSpan; depth: number }> {
  const ids = new Set(spans.map((s) => s.id));
  const children = new Map<string | null, TraceWaterfallSpan[]>();
  for (const s of spans) {
    const parent = s.parentId && ids.has(s.parentId) && s.parentId !== s.id ? s.parentId : null;
    children.set(parent, [...(children.get(parent) ?? []), s]);
  }
  for (const list of children.values()) list.sort((a, b) => a.startMs - b.startMs);
  const out: Array<{ span: TraceWaterfallSpan; depth: number }> = [];
  const seen = new Set<string>();
  const walk = (parent: string | null, depth: number) => {
    for (const s of children.get(parent) ?? []) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      out.push({ span: s, depth });
      walk(s.id, depth + 1);
    }
  };
  walk(null, 0);
  // A cycle in parent ids leaves spans unreached: list them at the top rather than lose them.
  for (const s of spans) if (!seen.has(s.id)) out.push({ span: s, depth: 0 });
  return out;
}

/** Deeper rows stop indenting here, so a long chain does not push labels off a narrow screen. */
const MAX_INDENT = 8;

export function TraceWaterfall({ spans, totalMs, selectedId, onSelect, labels, className }: TraceWaterfallProps): JSX.Element {
  const l: TraceWaterfallLabels = { ...DEFAULT_LABELS, ...labels, status: { ...DEFAULT_LABELS.status, ...labels?.status } };
  const total = Math.max(totalMs ?? 0, ...spans.map((s) => s.startMs + s.durationMs), 1);
  return (
    <ol className={cx("x-trace-waterfall", className)} aria-label={l.list}>
      {traceWaterfallOrder(spans).map(({ span: s, depth }) => {
        const bar: CSSProperties = {
          left: `${(Math.max(0, s.startMs) / total) * 100}%`,
          width: `max(2px, ${(Math.max(0, s.durationMs) / total) * 100}%)`,
        };
        const indent = { "--x-trace-depth": Math.min(depth, MAX_INDENT) } as CSSProperties;
        const body = (
          <>
            <span className="x-trace-label" style={indent}>
              {s.service ? <span className="x-trace-service">{s.service}</span> : null}
              <span className="x-trace-name">{s.label}</span>
              {s.status === "error" ? (
                <span className="x-trace-status">{l.status.error}</span>
              ) : (
                <span className="x-sr-only">{l.status[s.status]}</span>
              )}
              {s.detail ? <span className="x-trace-detail">{s.detail}</span> : null}
            </span>
            <span className="x-trace-track" aria-hidden="true">
              <span className="x-trace-bar" style={bar} />
            </span>
            <span className="x-trace-dur">{l.duration(s.durationMs)}</span>
          </>
        );
        return (
          <li key={s.id} className="x-trace-row" data-status={s.status} aria-level={depth + 1}>
            {onSelect ? (
              <button
                type="button"
                className="x-trace-row-inner"
                aria-pressed={selectedId === s.id}
                onClick={() => onSelect(selectedId === s.id ? null : s.id)}
              >
                {body}
              </button>
            ) : (
              <div className="x-trace-row-inner">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
