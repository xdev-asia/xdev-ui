import { describe, expect, it } from "vitest";
import {
  NODE_EDITOR,
  nodeGraphBounds,
  nodeGraphCanConnect,
  nodeGraphCurve,
  nodeGraphFit,
  nodeGraphHasCycle,
  nodeGraphHitInput,
  nodeGraphNudge,
  nodeGraphPort,
  nodeGraphSize,
  nodeGraphSnap,
  nodeGraphToWorld,
} from "./nodeGraph";

const node = (id: string, x: number, y: number, inputs = ["in"], outputs = ["out"]) => ({
  id,
  x,
  y,
  title: id,
  inputs: inputs.map((p) => ({ id: p })),
  outputs: outputs.map((p) => ({ id: p })),
});

describe("nodeGraphSnap", () => {
  it("rounds to the 24px grid, or another grid, and never gives -0", () => {
    expect(nodeGraphSnap(11)).toBe(0);
    expect(nodeGraphSnap(13)).toBe(24);
    expect(nodeGraphSnap(-37)).toBe(-48);
    expect(Object.is(nodeGraphSnap(-3), 0)).toBe(true);
    expect(nodeGraphSnap(26, 10)).toBe(30);
  });
});

describe("node size and ports", () => {
  it("is the header alone with one port a side, plus a row per port when a side has more", () => {
    expect(nodeGraphSize(node("a", 0, 0))).toEqual({ w: 240, h: 72 });
    expect(nodeGraphSize(node("a", 0, 0, ["in"], ["yes", "no", "maybe"]))).toEqual({ w: 240, h: 72 + 3 * 24 });
    expect(nodeGraphSize(node("a", 0, 0, [], []))).toEqual({ w: 240, h: 72 });
  });

  it("puts inputs on the left edge and outputs on the right, a lone port halfway down", () => {
    const n = node("a", 48, 96);
    expect(nodeGraphPort(n, "in", "in")).toEqual({ x: 48, y: 96 + 36 });
    expect(nodeGraphPort(n, "out", "out")).toEqual({ x: 48 + 240, y: 96 + 36 });
    expect(nodeGraphPort(n, "out", "nope")).toBeNull();
    expect(nodeGraphPort(n, "in", "out")).toBeNull();
  });

  it("gives each of several ports its own row under the header", () => {
    const n = node("a", 0, 0, ["in"], ["yes", "no"]);
    expect(nodeGraphPort(n, "out", "yes")!.y).toBe(72 + 12);
    expect(nodeGraphPort(n, "out", "no")!.y).toBe(72 + 36);
    expect(nodeGraphPort(n, "in", "in")!.y).toBe((72 + 48) / 2);
  });
});

describe("nodeGraphCurve", () => {
  it("leaves the output and reaches the input horizontally, with the midpoint halfway", () => {
    const c = nodeGraphCurve({ x: 0, y: 0 }, { x: 200, y: 100 });
    expect(c.d).toBe("M0 0C100 0 100 100 200 100");
    expect(c.mid).toEqual({ x: 100, y: 50 });
    expect(c.points).toHaveLength(4);
  });

  it("bends out at least 48px, so a backward edge loops round instead of folding flat", () => {
    const c = nodeGraphCurve({ x: 100, y: 0 }, { x: 80, y: 0 });
    expect(c.points[1]).toEqual({ x: 148, y: 0 });
    expect(c.points[2]).toEqual({ x: 32, y: 0 });
  });
});

describe("bounds, fit and world points", () => {
  it("wraps every node with padding, and is empty without nodes", () => {
    expect(nodeGraphBounds([])).toEqual({ left: 0, top: 0, w: 0, h: 0 });
    const b = nodeGraphBounds([node("a", 0, 0), node("b", 312, 48)]);
    expect(b).toEqual({ left: -48, top: -48, w: 312 + 240 + 96, h: 48 + 72 + 96 });
  });

  it("centres the graph in the box without going past the max zoom", () => {
    const b = { left: 0, top: 0, w: 200, h: 100 };
    expect(nodeGraphFit(b, { w: 400, h: 400 })).toEqual({ zoom: 1, x: 100, y: 150 });
    const small = nodeGraphFit({ left: 100, top: 0, w: 800, h: 100 }, { w: 400, h: 400 });
    expect(small.zoom).toBe(0.5);
    expect(small.x).toBe(-50); // the left edge, 100 * 0.5, lands at 0
    expect(nodeGraphFit({ left: 0, top: 0, w: 0, h: 0 }, { w: 400, h: 400 })).toEqual({ zoom: 1, x: NODE_EDITOR.pad, y: NODE_EDITOR.pad });
  });

  it("maps a viewport point to the world point under it", () => {
    expect(nodeGraphToWorld({ zoom: 2, x: 100, y: -20 }, { x: 300, y: 80 })).toEqual({ x: 100, y: 50 });
  });
});

describe("nodeGraphCanConnect", () => {
  const nodes = [node("a", 0, 0, [], ["out"]), node("b", 300, 0, ["in"], ["yes", "no"]), node("c", 600, 0, ["in", "extra"], [])];
  const edges = [{ id: "e1", from: "a", fromPort: "out", to: "b", toPort: "in" }];
  const c = (from: string, fromPort: string, to: string, toPort: string) => ({ from, fromPort, to, toPort });

  it("takes an output to a free input of another node, and lets an output fan out", () => {
    expect(nodeGraphCanConnect(c("b", "yes", "c", "in"), nodes, edges)).toBe(true);
    expect(nodeGraphCanConnect(c("a", "out", "c", "in"), nodes, edges)).toBe(true);
  });

  it("refuses input to output, the same node, unknown ports or nodes, a duplicate and a taken input", () => {
    expect(nodeGraphCanConnect(c("b", "in", "a", "out"), nodes, edges)).toBe(false);
    expect(nodeGraphCanConnect(c("b", "yes", "b", "in"), nodes, [])).toBe(false);
    expect(nodeGraphCanConnect(c("a", "nope", "c", "in"), nodes, edges)).toBe(false);
    expect(nodeGraphCanConnect(c("a", "out", "zzz", "in"), nodes, edges)).toBe(false);
    expect(nodeGraphCanConnect(c("a", "out", "b", "in"), nodes, edges)).toBe(false);
    expect(nodeGraphCanConnect(c("c", "x", "b", "in"), nodes, edges)).toBe(false);
  });
});

describe("nodeGraphHasCycle", () => {
  const chain = [
    { from: "a", to: "b" },
    { from: "b", to: "c" },
  ];
  it("is false for a chain and a fan-out, true once an edge closes a loop", () => {
    expect(nodeGraphHasCycle(chain)).toBe(false);
    expect(nodeGraphHasCycle([...chain, { from: "a", to: "c" }])).toBe(false);
    expect(nodeGraphHasCycle(chain, { from: "c", to: "a" })).toBe(true);
    expect(nodeGraphHasCycle(chain, { from: "c", to: "b" })).toBe(true);
    expect(nodeGraphHasCycle([], { from: "a", to: "a" })).toBe(true);
    expect(nodeGraphHasCycle([])).toBe(false);
  });
});

describe("nodeGraphHitInput", () => {
  const nodes = [node("a", 0, 0), node("b", 300, 0, ["x", "y"], [])];
  it("finds the nearest accepted input within the radius", () => {
    expect(nodeGraphHitInput(nodes, { x: 290, y: 84 }, 24)).toEqual({ node: "b", port: "x" });
    expect(nodeGraphHitInput(nodes, { x: 296, y: 106 }, 24)).toEqual({ node: "b", port: "y" });
    expect(nodeGraphHitInput(nodes, { x: 290, y: 90 }, 24, (_n, p) => p !== "x")).toEqual({ node: "b", port: "y" });
  });
  it("falls back to the first accepted input of the node under the point, else nothing", () => {
    expect(nodeGraphHitInput(nodes, { x: 420, y: 20 }, 24)).toEqual({ node: "b", port: "x" });
    expect(nodeGraphHitInput(nodes, { x: 420, y: 20 }, 24, () => false)).toBeNull();
    expect(nodeGraphHitInput(nodes, { x: 1000, y: 1000 }, 24)).toBeNull();
  });
});

describe("nodeGraphNudge", () => {
  it("moves one grid step per arrow, four with Shift, and ignores other keys", () => {
    expect(nodeGraphNudge("ArrowRight", false)).toEqual({ x: 24, y: 0 });
    expect(nodeGraphNudge("ArrowUp", true)).toEqual({ x: 0, y: -96 });
    expect(nodeGraphNudge("ArrowLeft", false)).toEqual({ x: -24, y: 0 });
    expect(nodeGraphNudge("ArrowDown", false)).toEqual({ x: 0, y: 24 });
    expect(nodeGraphNudge("a", false)).toBeNull();
  });
});
