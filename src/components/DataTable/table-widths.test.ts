import { describe, expect, it } from "vitest";
import { clampWidth, COLUMN_DEFAULT, COLUMN_MAX, COLUMN_MIN, LEAD_WIDTH, resizeColumn, tableWidth } from "./table-widths";

describe("column widths", () => {
  it("fixes every column at what is on screen on the first change, so only one moves", () => {
    expect(resizeColumn({}, { a: 120.4, b: 300 }, "a", 200)).toEqual({ a: 200, b: 300 });
  });
  it("keeps widths set before over measured ones, and those of hidden columns", () => {
    expect(resizeColumn({ a: 100, gone: 90 }, { a: 140, b: 200 }, "b", 210)).toEqual({ a: 100, b: 210, gone: 90 });
  });
  it("stays inside the limits", () => {
    expect(clampWidth(1)).toBe(COLUMN_MIN);
    expect(clampWidth(1e6)).toBe(COLUMN_MAX);
  });
  it("adds up shown columns, unknown ones and the narrow leading ones", () => {
    expect(tableWidth({ a: 100, gone: 500 }, ["a", "new"], 2)).toBe(100 + COLUMN_DEFAULT + 2 * LEAD_WIDTH);
  });
});
