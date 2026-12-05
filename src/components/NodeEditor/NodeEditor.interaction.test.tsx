import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import type { NodeEditorHandle, NodeEditorNode, NodeEditorProps } from "./NodeEditor";

// Hooks keep state across direct calls of the component, by call order.
const h = vi.hoisted(() => ({ slots: [] as unknown[], i: 0 }));
vi.mock("react", async (orig) => {
  const real = await orig<typeof import("react")>();
  const slot = <T,>(init: T): [number, T] => {
    const i = h.i++;
    if (!(i in h.slots)) h.slots[i] = init;
    return [i, h.slots[i] as T];
  };
  return {
    ...real,
    useEffect: () => {},
    useRef: (v: unknown) => slot({ current: v })[1],
    useState: (v: unknown) => {
      const [i, value] = slot(v);
      return [value, (n: unknown) => (h.slots[i] = typeof n === "function" ? (n as (p: unknown) => unknown)(h.slots[i]) : n)];
    },
    useImperativeHandle: (ref: { current: unknown } | null | undefined, make: () => unknown) => {
      if (ref) ref.current = make();
    },
  };
});
const { NodeEditor } = await import("./NodeEditor");
const { NODE_EDITOR_MIME } = await import("../../nodeGraph");

/** Slots of NodeEditor's hooks, in call order: refs root, press, skipClick; state box, view, auto, link. */
const SLOT = { box: 3, view: 4, auto: 5, link: 6 } as const;

// a (out) → b (in, out) → c (in); a→b is taken. Positions put b's output at 552, 36 and c's input at 624, 36.
const nodes: NodeEditorNode[] = [
  { id: "a", x: 0, y: 0, title: "Trigger", inputs: [], outputs: [{ id: "out" }] },
  { id: "b", x: 312, y: 0, title: "Script", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "c", x: 624, y: 0, title: "Voice", inputs: [{ id: "in" }], outputs: [] },
];
const edges = [{ id: "e1", from: "a", fromPort: "out", to: "b", toPort: "in" }];

beforeEach(() => {
  h.slots = [];
  h.i = 0;
});
type El = ReactElement<Record<string, any>>;
const render = (props: Partial<NodeEditorProps> = {}): El => {
  h.i = 0;
  return NodeEditor({ label: "Workflow", nodes, edges, ...props }) as El;
};
const cls = (c: string) => (e: ReactElement<Record<string, any>>) => typeof e.props.className === "string" && e.props.className.split(" ").includes(c);
const cards = (el: ReactElement) => findAll(el, cls("x-nodeeditor-card"));
const port = (el: ReactElement, side: "in" | "out", node: string) =>
  findAll(el, (e) => cls("x-nodeeditor-port")(e) && e.props["data-side"] === side && String(e.props["aria-label"] ?? "").includes(node))[0]!;
const status = (el: ReactElement) => findAll(el, (e) => e.props.role === "status")[0]!.props.children;
const target = { setPointerCapture() {}, releasePointerCapture() {}, setAttribute() {}, removeAttribute() {}, closest: () => ({}), tagName: "DIV" };
const ptr = (clientX: number, clientY: number, extra: Record<string, unknown> = {}) => ({
  button: 0,
  pointerId: 1,
  pointerType: "touch",
  clientX,
  clientY,
  timeStamp: 1000,
  stopPropagation: vi.fn(),
  currentTarget: target,
  target,
  ...extra,
});
const key = (k: string, extra: Record<string, unknown> = {}) => ({ key: k, preventDefault: vi.fn(), target, ...extra });

describe("NodeEditor interactions", () => {
  it("selects a node on press, Enter or Space, and a press without a move does not move it", () => {
    const onSelect = vi.fn();
    const onMove = vi.fn();
    const el = render({ onSelect, onMove });
    const card = cards(el)[1]!;
    const down = ptr(400, 30);
    card.props.onPointerDown(down);
    expect(down.stopPropagation).toHaveBeenCalled(); // PanZoom does not pan
    card.props.onPointerMove(ptr(401, 31));
    card.props.onPointerUp(ptr(401, 31));
    expect(onSelect).toHaveBeenCalledWith("b");
    expect(onMove).not.toHaveBeenCalled();
    card.props.onKeyDown(key("Enter"));
    card.props.onKeyDown(key(" "));
    expect(onSelect).toHaveBeenCalledTimes(3);
  });

  it("drags a node with any pointer on the 24px grid, once per grid step", () => {
    const onMove = vi.fn();
    const card = cards(render({ onMove }))[0]!;
    card.props.onPointerDown(ptr(10, 10));
    card.props.onPointerMove(ptr(40, 15));
    expect(onMove).toHaveBeenLastCalledWith("a", 24, 0);
    card.props.onPointerMove(ptr(42, 16));
    expect(onMove).toHaveBeenCalledTimes(1);
    card.props.onPointerMove(ptr(10, 58));
    expect(onMove).toHaveBeenLastCalledWith("a", 0, 48);
    card.props.onPointerUp(ptr(10, 58));
    card.props.onPointerMove(ptr(200, 200));
    expect(onMove).toHaveBeenCalledTimes(2);
  });

  it("moves the selected node with arrows, one grid step or four with Shift", () => {
    const onMove = vi.fn();
    const el = render({ onMove, selected: "b" });
    cards(el)[1]!.props.onKeyDown(key("ArrowRight"));
    expect(onMove).toHaveBeenLastCalledWith("b", 336, 0);
    cards(el)[1]!.props.onKeyDown(key("ArrowDown", { shiftKey: true }));
    expect(onMove).toHaveBeenLastCalledWith("b", 312, 96);
    cards(el)[0]!.props.onKeyDown(key("ArrowRight")); // not selected
    expect(onMove).toHaveBeenCalledTimes(2);
  });

  it("connects by click: an output, then an accepted input, with the inputs in the Tab order only meanwhile", () => {
    const onConnect = vi.fn();
    let el = render({ onConnect });
    expect(port(el, "in", "Voice").props.tabIndex).toBe(-1);
    port(el, "out", "Script").props.onClick({ timeStamp: 1 });
    el = render({ onConnect });
    expect(status(el)).toBe("Connecting from Script output. Choose an input, or press Escape to cancel.");
    expect(port(el, "out", "Script").props["aria-pressed"]).toBe(true);
    const voice = port(el, "in", "Voice");
    expect(voice.props.tabIndex).toBe(0);
    expect(voice.props["data-target"]).toBe("");
    expect(port(el, "in", "Script").props["aria-disabled"]).toBe(true); // its own input
    voice.props.onClick();
    expect(onConnect).toHaveBeenCalledWith({ from: "b", fromPort: "out", to: "c", toPort: "in" });
    expect(status(render({ onConnect }))).toBe("");
  });

  it("refuses a taken input and what canConnect rejects", () => {
    const onConnect = vi.fn();
    const canConnect = vi.fn(() => false);
    port(render({ onConnect, canConnect }), "out", "Trigger").props.onClick({ timeStamp: 1 });
    const el = render({ onConnect, canConnect });
    const taken = port(el, "in", "Script");
    expect(taken.props["aria-disabled"]).toBe(true);
    taken.props.onClick();
    port(el, "in", "Voice").props.onClick();
    expect(onConnect).not.toHaveBeenCalled();
    expect(canConnect).toHaveBeenCalledWith({ from: "a", fromPort: "out", to: "c", toPort: "in" });
    expect(canConnect).not.toHaveBeenCalledWith(expect.objectContaining({ to: "b" })); // built-in rules first
  });

  it("stops a click-to-connect with Escape, the Cancel button, the same port again, or a tap on the canvas", () => {
    const linking = () => h.slots[SLOT.link] != null;
    port(render(), "out", "Script").props.onClick({ timeStamp: 1 });
    render().props.onKeyDown(key("Escape"));
    expect(linking()).toBe(false);

    port(render(), "out", "Script").props.onClick({ timeStamp: 1 });
    const cancel = findAll(render(), (e) => e.props.children === "Cancel")[0]!;
    cancel.props.onClick();
    expect(linking()).toBe(false);

    port(render(), "out", "Script").props.onClick({ timeStamp: 1 });
    port(render(), "out", "Script").props.onClick({ timeStamp: 1 });
    expect(linking()).toBe(false);

    port(render(), "out", "Script").props.onClick({ timeStamp: 1 });
    const root = render();
    root.props.onPointerDown(ptr(900, 300));
    root.props.onPointerUp(ptr(901, 300));
    expect(linking()).toBe(false);
  });

  it("connects by dragging from an output to near an input, and the click that ends the drag starts nothing", () => {
    const onConnect = vi.fn();
    const out = port(render({ onConnect }), "out", "Script");
    out.props.onPointerDown(ptr(552, 36));
    out.props.onPointerMove(ptr(610, 40));
    const el = render({ onConnect });
    expect(findAll(el, cls("x-nodeeditor-link"))).toHaveLength(1);
    expect(port(el, "in", "Voice").props["data-over"]).toBe("");
    out.props.onPointerUp(ptr(615, 40));
    out.props.onClick({ timeStamp: 1001 });
    expect(onConnect).toHaveBeenCalledWith({ from: "b", fromPort: "out", to: "c", toPort: "in" });
    expect(h.slots[SLOT.link]).toBeNull();
  });

  it("drops a drag-to-connect that ends away from any input", () => {
    const onConnect = vi.fn();
    const out = port(render({ onConnect }), "out", "Script");
    out.props.onPointerDown(ptr(552, 36));
    out.props.onPointerMove(ptr(560, 300));
    out.props.onPointerUp(ptr(560, 300));
    expect(onConnect).not.toHaveBeenCalled();
    expect(h.slots[SLOT.link]).toBeNull();
  });

  it("selects an edge on press and deletes it from its button", () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    const hit = findAll(render({ onSelect, onDelete }), cls("x-nodeeditor-edge-hit"))[0]!;
    expect(hit.props["aria-label"]).toBe("Connection from Trigger output to Script input");
    hit.props.onPointerDown(ptr(300, 36));
    expect(onSelect).toHaveBeenCalledWith("e1");
    const button = findAll(render({ onSelect, onDelete, selected: "e1" }), (e) => e.props.label === "Delete connection")[0]!;
    button.props.onClick();
    expect(onDelete).toHaveBeenCalledWith("e1");
  });

  it("deletes the selection with Delete or Backspace, but not while typing or read-only", () => {
    const onDelete = vi.fn();
    render({ onDelete, selected: "b" }).props.onKeyDown(key("Delete"));
    render({ onDelete, selected: "e1" }).props.onKeyDown(key("Backspace"));
    expect(onDelete.mock.calls).toEqual([["b"], ["e1"]]);
    render({ onDelete, selected: "b" }).props.onKeyDown(key("Delete", { target: { tagName: "INPUT" } }));
    render({ onDelete, selected: "b", readOnly: true }).props.onKeyDown(key("Delete"));
    render({ onDelete }).props.onKeyDown(key("Delete"));
    expect(onDelete).toHaveBeenCalledTimes(2);
  });

  it("clears the selection on a canvas tap or Escape, but not after a pan", () => {
    const onSelect = vi.fn();
    const root = render({ onSelect, selected: "b" });
    root.props.onPointerDown(ptr(900, 300));
    root.props.onPointerUp(ptr(960, 300));
    expect(onSelect).not.toHaveBeenCalled();
    root.props.onPointerDown(ptr(900, 300));
    root.props.onPointerUp(ptr(901, 301));
    expect(onSelect).toHaveBeenCalledWith(null);
    render({ onSelect, selected: "b" }).props.onKeyDown(key("Escape"));
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("read-only: selects, but never moves, connects or deletes", () => {
    const onSelect = vi.fn();
    const onMove = vi.fn();
    const el = render({ readOnly: true, onSelect, onMove, selected: "a" });
    const card = cards(el)[0]!;
    card.props.onPointerDown(ptr(10, 10));
    card.props.onPointerMove(ptr(100, 100));
    card.props.onKeyDown(key("ArrowRight"));
    expect(onSelect).not.toHaveBeenCalled(); // already selected
    cards(el)[1]!.props.onPointerDown(ptr(400, 10));
    expect(onSelect).toHaveBeenCalledWith("b");
    expect(onMove).not.toHaveBeenCalled();
    expect(findAll(el, (e) => e.type === "button" && cls("x-nodeeditor-port")(e))).toHaveLength(0);
  });

  it("accepts a palette drop at the snapped world point, and nothing else", () => {
    const onDropItem = vi.fn();
    const dt = (types: string[]) => ({ types, dropEffect: "none", getData: (t: string) => (t === NODE_EDITOR_MIME ? "voice" : "") });
    const el = render({ onDropItem });
    const over = { preventDefault: vi.fn(), dataTransfer: dt([NODE_EDITOR_MIME]), clientX: 50, clientY: 30 };
    el.props.onDragOver(over);
    expect(over.preventDefault).toHaveBeenCalled();
    expect(over.dataTransfer.dropEffect).toBe("copy");
    el.props.onDrop({ ...over, preventDefault: vi.fn() });
    expect(onDropItem).toHaveBeenCalledWith("voice", { x: 48, y: 24 });
    const file = { preventDefault: vi.fn(), dataTransfer: dt(["Files"]), clientX: 0, clientY: 0 };
    el.props.onDragOver(file);
    expect(file.preventDefault).not.toHaveBeenCalled();
    render({ onDropItem, readOnly: true }).props.onDrop({ ...over, preventDefault: vi.fn() });
    expect(onDropItem).toHaveBeenCalledTimes(1);
  });

  it("gives a handle whose center() is the snapped world point in the middle of the view", () => {
    const ref = { current: null as NodeEditorHandle | null };
    render({ ref });
    h.slots[SLOT.box] = { w: 400, h: 200 };
    h.slots[SLOT.view] = { zoom: 2, x: -100, y: 10 };
    render({ ref });
    // Middle 200, 100 → world (200 + 100) / 2 = 150, (100 - 10) / 2 = 45 → snapped 144, 48.
    expect(ref.current!.center()).toEqual({ x: 144, y: 48 });
    h.slots[SLOT.auto] = false;
    ref.current!.fit();
    expect(h.slots[SLOT.auto]).toBe(true);
  });

  it("stops fitting itself once the user zooms or pans", () => {
    const pz = (el: ReactElement) => findAll(el, (e) => e.props.label === "Workflow" && typeof e.props.onPan === "function")[0]!;
    h.slots[SLOT.box] = { w: 400, h: 200 };
    pz(render()).props.onPan(10, 20);
    expect(h.slots[SLOT.auto]).toBe(false);
    expect(h.slots[SLOT.view]).toMatchObject({ x: 10, y: 20 });
    const zoomIn = findAll(render(), (e) => e.props.label === "Zoom in")[0]!;
    zoomIn.props.onClick();
    expect((h.slots[SLOT.view] as { zoom: number }).zoom).toBe(1.25);
  });
});
