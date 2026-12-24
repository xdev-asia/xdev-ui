import { describe, expect, it } from "vitest";
import { dictionaries } from ".";
import { uiLabels } from "./xdev-ui-labels";

const leaves = (o: object, at = ""): [string, unknown][] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? leaves(v as object, `${at}${k}.`) : [[at + k, v] as [string, unknown]]));
const vars = (s: unknown): string[] => (typeof s === "string" ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort() : []);

describe("the two languages", () => {
  it("have the same keys and the same variables", () => {
    const vi = new Map(leaves(dictionaries.vi));
    for (const [key, text] of leaves(dictionaries.en)) expect(vars(vi.get(key)), key).toEqual(vars(text));
    expect(vi.size).toBe(leaves(dictionaries.en).length);
  });
  it("have the same library labels", () => {
    expect(leaves(uiLabels.vi).map(([k]) => k)).toEqual(leaves(uiLabels.en).map(([k]) => k));
  });
});
