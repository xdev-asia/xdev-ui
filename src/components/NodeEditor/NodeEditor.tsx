import {
  Fragment,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";
import type { IconName } from "../../icons";
import { cx } from "../../internal/cx";
import {
  NODE_EDITOR,
  NODE_EDITOR_MIME,
  nodeGraphBounds,
  nodeGraphCanConnect,
  nodeGraphCurve,
  nodeGraphFit,
  nodeGraphHitInput,
  nodeGraphNudge,
  nodeGraphPort,
  nodeGraphSize,
  nodeGraphSnap,
  nodeGraphToWorld,
} from "../../nodeGraph";
import { stepZoom, zoomAt, type PanZoomState, type Point } from "../../panZoom";
import type { SessionState } from "../../types";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import { IconButton } from "../IconButton/IconButton";
import { PanZoom } from "../PanZoom/PanZoom";
import { StatusDot } from "../StatusDot/StatusDot";

const MIN = 0.2;
const MAX = 2;
/** Fit never enlarges past 100%, so one node does not fill the canvas. */
const FIT_MAX = 1;
/** A press that moves less than this (screen px) is a click, not a drag. */
const SLOP = 4;
/** How close (screen px) a dragged connection must come to an input to snap to it. */
const HIT = 24;

export interface NodeEditorPort {
  id: string;
  /** Shown beside the port when its side has more than one ("yes", "no"); also part of its accessible name. */
  label?: string;
}

export type NodeEditorState = "idle" | "running" | "waiting" | "done" | "failed";

export interface NodeEditorNode {
  id: string;
  /** Top-left corner, in world px (zoom 1). */
  x: number;
  y: number;
  title: string;
  /** A short second line ("gpt-x · 20s"). Say the run state and why a node is invalid here too. */
  detail?: string;
  icon?: IconName;
  /** On the left edge. */
  inputs: NodeEditorPort[];
  /** On the right edge. */
  outputs: NodeEditorPort[];
  /** Live run state: a `StatusDot` and a border tint. Edges into and out of a `running` node move. */
  state?: NodeEditorState;
  /** Its settings are incomplete: an amber border. */
  invalid?: boolean;
}

export interface NodeEditorEdge {
  id: string;
  from: string;
  fromPort: string;
  to: string;
  toPort: string;
}

/** An edge the user asked for: from an output port of `from` to an input port of `to`. */
export interface NodeEditorConnection {
  from: string;
  fromPort: string;
  to: string;
  toPort: string;
}

/** Given through `ref`. */
export interface NodeEditorHandle {
  /** The world point at the middle of the viewport, snapped to the grid: where an "Add node" button puts a node. */
  center(): { x: number; y: number };
  /** Fits the view to the nodes again, as the fit button does. */
  fit(): void;
}

export interface NodeEditorLabels {
  zoomIn: string;
  zoomOut: string;
  fit: string;
  /** aria-label of the zoom controls group. */
  controls: string;
  /** The delete button on a selected edge. */
  deleteEdge: string;
  /** A port's name when it has no `label`. */
  input: string;
  output: string;
  /** aria-label of an output port. */
  connectFrom: (port: string, node: string) => string;
  /** aria-label of an input port. */
  connectTo: (port: string, node: string) => string;
  /** Said (and shown) while a click-to-connect waits for an input. */
  connecting: (port: string, node: string) => string;
  /** The button that stops a click-to-connect. */
  cancelConnect: string;
  /** aria-label of an edge, from the titles of its nodes and the names of its ports. */
  edge: (fromNode: string, fromPort: string, toNode: string, toPort: string) => string;
}

const DEFAULT_LABELS: NodeEditorLabels = {
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit to view",
  controls: "Zoom",
  deleteEdge: "Delete connection",
  input: "input",
  output: "output",
  connectFrom: (port, node) => `Connect from ${node} ${port}`,
  connectTo: (port, node) => `Connect to ${node} ${port}`,
  connecting: (port, node) => `Connecting from ${node} ${port}. Choose an input, or press Escape to cancel.`,
  cancelConnect: "Cancel",
  edge: (fromNode, fromPort, toNode, toPort) => `Connection from ${fromNode} ${fromPort} to ${toNode} ${toPort}`,
};

export interface NodeEditorProps {
  nodes: NodeEditorNode[];
  edges: NodeEditorEdge[];
  /** The selected node id or edge id. */
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  /** A node was dragged or nudged; `x` and `y` are snapped to the 24 px grid. Called while dragging. */
  onMove?: (id: string, x: number, y: number) => void;
  /** The user connected an output to an input that passed the built-in rules and `canConnect`. */
  onConnect?: (c: NodeEditorConnection) => void;
  /** Delete or Backspace on the selection, or the delete button of a selected edge. */
  onDelete?: (id: string) => void;
  /** The app's rules on top of the built-in ones (`nodeGraphCanConnect`); `nodeGraphHasCycle` keeps it a DAG. */
  canConnect?: (c: NodeEditorConnection) => boolean;
  /** A drag with `dataTransfer` type `application/x-node-editor` (`NODE_EDITOR_MIME`) was dropped; `at` is the world point under the pointer, snapped. */
  onDropItem?: (payload: string, at: { x: number; y: number }) => void;
  /** Viewing a run: no drag, connect or delete. Selecting still works. */
  readOnly?: boolean;
  /** Accessible name of the canvas. */
  label: string;
  labels?: Partial<NodeEditorLabels>;
  ref?: Ref<NodeEditorHandle>;
  className?: string;
}

const DOT: Record<NodeEditorState, SessionState> = { idle: "idle", running: "working", waiting: "waiting", done: "done", failed: "failed" };

type Press =
  | { kind: "canvas"; px: number; py: number }
  | { kind: "node"; id: string; px: number; py: number; x: number; y: number; last: Point; moved: boolean }
  | { kind: "port"; from: string; fromPort: string; px: number; py: number; moved: boolean };

/** A connection being made: from an output, to the pointer (`at`) or the input it is over. `drag` is false for click-to-connect. */
interface Link {
  from: string;
  fromPort: string;
  at: Point | null;
  over: { node: string; port: string } | null;
  drag: boolean;
}

const typing = (t: EventTarget | null): boolean => {
  const el = t as HTMLElement | null;
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName ?? "") || el.isContentEditable === true);
};

/** Nodes with ports on a dot grid you pan and zoom, joined by curves you draw from output to input. The app owns the graph. */
export function NodeEditor({
  nodes,
  edges,
  selected = null,
  onSelect,
  onMove,
  onConnect,
  onDelete,
  canConnect,
  onDropItem,
  readOnly = false,
  label,
  labels,
  ref,
  className,
}: NodeEditorProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  /** A drag-to-connect ends with a click on the port it started from; that click must not start a click-to-connect. */
  const skipClick = useRef<{ port: string; until: number } | null>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState<PanZoomState | null>(null);
  /** True until the user zooms, pans or touches a node: a resize or a new node then fits again. */
  const [auto, setAuto] = useState(true);
  const [link, setLink] = useState<Link | null>(null);

  const world = nodeGraphBounds(nodes);
  useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setBox({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (auto && box) setView(nodeGraphFit(world, box, FIT_MAX));
  }, [auto, box, world.left, world.top, world.w, world.h]);

  const current = view ?? { zoom: 1, x: 0, y: 0 };
  const change = (next: PanZoomState): void => {
    setAuto(false);
    setView(next);
  };
  const step = (dir: 1 | -1): void => {
    if (!box) return;
    const next = stepZoom(current.zoom, dir, undefined, MIN, MAX);
    change(zoomAt(current, { x: box.w / 2, y: box.h / 2 }, next / current.zoom, MIN, MAX));
  };
  const refit = (): void => {
    setAuto(true);
    if (box) setView(nodeGraphFit(world, box, FIT_MAX));
  };
  const viewport = (): HTMLElement | null => root.current?.querySelector<HTMLElement>(".x-panzoom") ?? null;
  const toWorld = (clientX: number, clientY: number): Point => {
    const r = (viewport() ?? root.current)?.getBoundingClientRect() ?? { left: 0, top: 0 };
    return nodeGraphToWorld(current, { x: clientX - r.left, y: clientY - r.top });
  };
  useImperativeHandle(ref, () => ({
    center: () => {
      const p = nodeGraphToWorld(current, { x: (box?.w ?? 0) / 2, y: (box?.h ?? 0) / 2 });
      return { x: nodeGraphSnap(p.x), y: nodeGraphSnap(p.y) };
    },
    fit: refit,
  }));

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const editable = !readOnly;
  const allowed = (c: NodeEditorConnection): boolean => nodeGraphCanConnect(c, nodes, edges) && (canConnect?.(c) ?? true);
  const linkable = (node: string, port: string): boolean => !!link && allowed({ from: link.from, fromPort: link.fromPort, to: node, toPort: port });
  const portName = (p: NodeEditorPort, side: "in" | "out"): string => p.label ?? (side === "in" ? l.input : l.output);
  const focusCanvas = (): void => viewport()?.focus();
  const release = (e: PointerEvent<Element>): void => {
    press.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    e.currentTarget.removeAttribute?.("data-dragging");
  };
  const moved = (p: { px: number; py: number }, e: PointerEvent<Element>): boolean => Math.hypot(e.clientX - p.px, e.clientY - p.py) >= SLOP;

  // The canvas: a press on the background that does not move clears the selection (or stops a click-to-connect).
  // Nodes, ports and edges stop their own presses, so PanZoom does not pan them.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0 || !(e.target as Element | null)?.closest?.(".x-panzoom")) return;
    press.current = { kind: "canvas", px: e.clientX, py: e.clientY };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    if (link && !link.drag && !press.current && e.pointerType === "mouse") setLink({ ...link, at: toWorld(e.clientX, e.clientY) });
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>): void => {
    const p = press.current;
    if (p?.kind !== "canvas") return;
    press.current = null;
    if (moved(p, e)) return;
    if (link) setLink(null);
    else if (selected != null) onSelect?.(null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === "Escape") {
      if (link) setLink(null);
      else if (selected != null && onSelect) onSelect(null);
      else return;
      e.preventDefault();
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && selected != null && editable && onDelete && !typing(e.target)) {
      e.preventDefault();
      onDelete(selected);
      focusCanvas();
    }
  };
  const accepts = (e: DragEvent<HTMLDivElement>): boolean => !!onDropItem && editable && Array.from(e.dataTransfer?.types ?? []).includes(NODE_EDITOR_MIME);
  const onDragOver = (e: DragEvent<HTMLDivElement>): void => {
    if (!accepts(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };
  const onDrop = (e: DragEvent<HTMLDivElement>): void => {
    if (!accepts(e)) return;
    e.preventDefault();
    const at = toWorld(e.clientX, e.clientY);
    setAuto(false);
    onDropItem!(e.dataTransfer.getData(NODE_EDITOR_MIME), { x: nodeGraphSnap(at.x), y: nodeGraphSnap(at.y) });
  };

  // A node: a press selects it, a drag moves it on the grid, arrows nudge it.
  const nodeDown = (n: NodeEditorNode) => (e: PointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setAuto(false);
    if (selected !== n.id) onSelect?.(n.id);
    if (!editable || !onMove) return;
    press.current = { kind: "node", id: n.id, px: e.clientX, py: e.clientY, x: n.x, y: n.y, last: { x: n.x, y: n.y }, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const nodeMove = (e: PointerEvent<HTMLDivElement>): void => {
    const p = press.current;
    if (p?.kind !== "node" || (!p.moved && !moved(p, e))) return;
    if (!p.moved) e.currentTarget.setAttribute?.("data-dragging", "");
    p.moved = true;
    const x = nodeGraphSnap(p.x + (e.clientX - p.px) / current.zoom);
    const y = nodeGraphSnap(p.y + (e.clientY - p.py) / current.zoom);
    if (x === p.last.x && y === p.last.y) return;
    p.last = { x, y };
    onMove?.(p.id, x, y);
  };
  const nodeKey = (n: NodeEditorNode) => (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(n.id);
      return;
    }
    const d = nodeGraphNudge(e.key, e.shiftKey);
    if (!d || !editable || !onMove || selected !== n.id) return;
    e.preventDefault();
    setAuto(false);
    onMove(n.id, nodeGraphSnap(n.x) + d.x, nodeGraphSnap(n.y) + d.y);
  };

  // An output port: drag to an input, or activate it and then an input (touch, keyboard).
  const hitFrom = (from: string, fromPort: string, at: Point) =>
    nodeGraphHitInput(nodes, at, HIT / current.zoom, (node, port) => allowed({ from, fromPort, to: node, toPort: port }));
  const portDown = (n: NodeEditorNode, port: NodeEditorPort) => (e: PointerEvent<HTMLButtonElement>): void => {
    if (e.button !== 0) return;
    e.stopPropagation();
    press.current = { kind: "port", from: n.id, fromPort: port.id, px: e.clientX, py: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const portMove = (e: PointerEvent<HTMLButtonElement>): void => {
    const p = press.current;
    if (p?.kind !== "port" || (!p.moved && !moved(p, e))) return;
    p.moved = true;
    const at = toWorld(e.clientX, e.clientY);
    setLink({ from: p.from, fromPort: p.fromPort, at, over: hitFrom(p.from, p.fromPort, at), drag: true });
  };
  const portUp = (e: PointerEvent<HTMLButtonElement>): void => {
    const p = press.current;
    release(e);
    if (p?.kind !== "port" || !p.moved) return;
    skipClick.current = { port: `${p.from}:${p.fromPort}`, until: e.timeStamp + 500 };
    const over = hitFrom(p.from, p.fromPort, toWorld(e.clientX, e.clientY));
    setLink(null);
    if (over) onConnect?.({ from: p.from, fromPort: p.fromPort, to: over.node, toPort: over.port });
  };
  const portCancel = (e: PointerEvent<HTMLButtonElement>): void => {
    release(e);
    if (link?.drag) setLink(null);
  };
  const outClick = (n: NodeEditorNode, port: NodeEditorPort) => (e: { timeStamp: number }): void => {
    const skip = skipClick.current;
    skipClick.current = null;
    if (skip?.port === `${n.id}:${port.id}` && e.timeStamp < skip.until) return;
    const same = link?.from === n.id && link.fromPort === port.id;
    setLink(same ? null : { from: n.id, fromPort: port.id, at: null, over: null, drag: false });
  };
  const inClick = (n: NodeEditorNode, port: NodeEditorPort) => (): void => {
    if (!link) return;
    const c = { from: link.from, fromPort: link.fromPort, to: n.id, toPort: port.id };
    if (!allowed(c)) return;
    setLink(null);
    onConnect?.(c);
  };
  const stop = (e: PointerEvent<Element>): void => e.stopPropagation();

  const renderPort = (n: NodeEditorNode, port: NodeEditorPort, side: "in" | "out", many: boolean): JSX.Element => {
    const top = nodeGraphPort(n, side, port.id)!.y - n.y;
    const name = portName(port, side);
    const tag = many && port.label ? (
      <span className="x-nodeeditor-port-label" data-side={side} style={{ top }} aria-hidden="true">
        {port.label}
      </span>
    ) : null;
    let el: JSX.Element;
    if (!editable) el = <span className="x-nodeeditor-port" data-side={side} style={{ top }} aria-hidden="true" />;
    else if (side === "out") {
      const active = link?.from === n.id && link.fromPort === port.id;
      el = (
        <button
          type="button"
          className="x-nodeeditor-port"
          data-side="out"
          data-active={active ? "" : undefined}
          style={{ top }}
          aria-label={l.connectFrom(name, n.title)}
          aria-pressed={active}
          onPointerDown={portDown(n, port)}
          onPointerMove={portMove}
          onPointerUp={portUp}
          onPointerCancel={portCancel}
          onClick={outClick(n, port)}
        />
      );
    } else {
      const ok = linkable(n.id, port.id);
      const over = link?.over?.node === n.id && link.over.port === port.id;
      el = (
        <button
          type="button"
          className="x-nodeeditor-port"
          data-side="in"
          data-target={ok ? "" : undefined}
          data-over={over ? "" : undefined}
          style={{ top }}
          aria-label={l.connectTo(name, n.title)}
          aria-disabled={!ok}
          tabIndex={ok ? 0 : -1}
          onPointerDown={stop}
          onClick={inClick(n, port)}
        />
      );
    }
    return (
      <Fragment key={`${side}:${port.id}`}>
        {el}
        {tag}
      </Fragment>
    );
  };

  const drawn = edges.flatMap((edge) => {
    const a = byId.get(edge.from);
    const b = byId.get(edge.to);
    const p1 = a && nodeGraphPort(a, "out", edge.fromPort);
    const p2 = b && nodeGraphPort(b, "in", edge.toPort);
    return a && b && p1 && p2 ? [{ edge, a, b, curve: nodeGraphCurve(p1, p2) }] : [];
  });
  const source = link ? byId.get(link.from) : undefined;
  const start = source && link ? nodeGraphPort(source, "out", link.fromPort) : null;
  const overNode = link?.over ? byId.get(link.over.node) : undefined;
  const end = overNode && link?.over ? nodeGraphPort(overNode, "in", link.over.port) : (link?.at ?? null);
  const live = start && end ? nodeGraphCurve(start, end) : null;
  // The SVG covers every node and every curve's control points (a curve stays inside them), so its paths take clicks.
  let sl = world.left, st = world.top, sr = world.left + world.w, sb = world.top + world.h;
  for (const c of [...drawn.map((d) => d.curve), ...(live ? [live] : [])]) {
    for (const p of c.points) {
      sl = Math.min(sl, p.x - NODE_EDITOR.pad);
      st = Math.min(st, p.y - NODE_EDITOR.pad);
      sr = Math.max(sr, p.x + NODE_EDITOR.pad);
      sb = Math.max(sb, p.y + NODE_EDITOR.pad);
    }
  }
  const svg = { left: sl, top: st, width: Math.max(1, sr - sl), height: Math.max(1, sb - st) };
  const svgStyle = { marginLeft: svg.left, marginTop: svg.top, width: svg.width, height: svg.height };
  const nameOf = (n: NodeEditorNode, side: "in" | "out", id: string): string => portName((side === "in" ? n.inputs : n.outputs).find((q) => q.id === id) ?? { id }, side);
  const chosen = drawn.find((d) => d.edge.id === selected);
  const waiting = link && !link.drag && source ? l.connecting(nameOf(source, "out", link.fromPort), source.title) : "";

  const style = {
    "--x-nodeeditor-node-w": `${NODE_EDITOR.w}px`,
    "--x-nodeeditor-zoom": current.zoom,
    "--x-nodeeditor-grid": `${NODE_EDITOR.grid * current.zoom}px`,
    "--x-nodeeditor-grid-x": `${current.x}px`,
    "--x-nodeeditor-grid-y": `${current.y}px`,
  } as CSSProperties;

  return (
    <div
      ref={root}
      className={cx("x-nodeeditor", className)}
      data-ready={view ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      data-linking={link ? "" : undefined}
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <PanZoom
        zoom={current.zoom}
        x={current.x}
        y={current.y}
        min={MIN}
        max={MAX}
        label={label}
        onZoom={change}
        onPan={(x, y) => change({ ...current, x, y })}
        onReset={refit}
      >
        <div className="x-nodeeditor-world">
          {nodes.map((n) => {
            const size = nodeGraphSize(n);
            const isSelected = selected === n.id;
            return (
              <div
                key={n.id}
                className="x-nodeeditor-node"
                data-state={n.state}
                data-invalid={n.invalid ? "" : undefined}
                data-selected={isSelected ? "" : undefined}
                data-source={link?.from === n.id ? "" : undefined}
                style={{ left: n.x, top: n.y, height: size.h }}
              >
                <div
                  className="x-nodeeditor-card"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onPointerDown={nodeDown(n)}
                  onPointerMove={nodeMove}
                  onPointerUp={release}
                  onPointerCancel={release}
                  onKeyDown={nodeKey(n)}
                  onClick={() => selected !== n.id && onSelect?.(n.id)}
                >
                  {n.icon && (
                    <span className="x-nodeeditor-icon">
                      <Icon name={n.icon} />
                    </span>
                  )}
                  <span className="x-nodeeditor-text">
                    <span className="x-nodeeditor-title">{n.title}</span>
                    {n.detail && <span className="x-nodeeditor-detail">{n.detail}</span>}
                  </span>
                  {n.state && <StatusDot state={DOT[n.state]} pulse={n.state === "running"} className="x-nodeeditor-dot" />}
                </div>
                {n.inputs.map((p) => renderPort(n, p, "in", n.inputs.length > 1))}
                {n.outputs.map((p) => renderPort(n, p, "out", n.outputs.length > 1))}
              </div>
            );
          })}
          <svg className="x-nodeeditor-edges" style={svgStyle} viewBox={`${svg.left} ${svg.top} ${svg.width} ${svg.height}`}>
            {drawn.map(({ edge, a, b, curve }) => {
              const isSelected = selected === edge.id;
              const select = (): void => {
                if (!isSelected) onSelect?.(edge.id);
              };
              return (
                <g
                  key={edge.id}
                  data-selected={isSelected ? "" : undefined}
                  data-running={a.state === "running" || b.state === "running" ? "" : undefined}
                >
                  <path className="x-nodeeditor-edge" d={curve.d} />
                  <path
                    className="x-nodeeditor-edge-hit"
                    d={curve.d}
                    role="button"
                    tabIndex={0}
                    aria-label={l.edge(a.title, nameOf(a, "out", edge.fromPort), b.title, nameOf(b, "in", edge.toPort))}
                    aria-pressed={isSelected}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.stopPropagation();
                      select();
                    }}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      e.preventDefault();
                      select();
                    }}
                    onClick={select}
                  />
                </g>
              );
            })}
            {live && <path className="x-nodeeditor-link" d={live.d} />}
          </svg>
          {chosen && editable && onDelete && (
            <IconButton
              className="x-nodeeditor-edge-delete"
              icon="trash"
              size="sm"
              tone="danger"
              label={l.deleteEdge}
              style={{ left: chosen.curve.mid.x, top: chosen.curve.mid.y }}
              onPointerDown={stop}
              onClick={() => {
                onDelete(chosen.edge.id);
                focusCanvas();
              }}
            />
          )}
        </div>
      </PanZoom>
      <span className="x-sr-only" role="status">
        {waiting}
      </span>
      {waiting && (
        <div className="x-nodeeditor-bar">
          <span aria-hidden="true">{waiting}</span>
          <Button size="sm" onClick={() => setLink(null)}>
            {l.cancelConnect}
          </Button>
        </div>
      )}
      <div className="x-nodeeditor-controls" role="group" aria-label={l.controls}>
        <IconButton icon="plus" size="sm" label={l.zoomIn} onClick={() => step(1)} />
        <IconButton icon="minus" size="sm" label={l.zoomOut} onClick={() => step(-1)} />
        <IconButton icon="maximize" size="sm" label={l.fit} onClick={refit} />
      </div>
    </div>
  );
}
