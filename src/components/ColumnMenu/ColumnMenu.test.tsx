import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { Checkbox } from "../Checkbox/Checkbox";
import { Button } from "../Button/Button";

vi.mock("react", async (orig) => {
  const React = await orig<typeof import("react")>();
  return { ...React, useState: (v: unknown) => [v, () => {}] };
});
const { ColumnMenu } = await import("./ColumnMenu");
const columns = [{ key: "name", label: "Name", required: true }, { key: "phone", label: "Phone" }, { key: "due", label: "Due" }];

describe("ColumnMenu", () => {
  it("says how many columns are hidden in the button's own text", () => {
    expect(renderToStaticMarkup(<ColumnMenu columns={columns} hidden={new Set()} onHiddenChange={() => {}} />)).toMatch(/>Columns<\/button>/);
    expect(renderToStaticMarkup(<ColumnMenu columns={columns} hidden={new Set(["due", "gone"])} onHiddenChange={() => {}} />)).toContain("Columns, 1 hidden");
  });
  it("toggles a column, and keeps a required one on and locked", () => {
    const onHiddenChange = vi.fn();
    const onReset = vi.fn();
    const tree = ColumnMenu({ columns, hidden: new Set(["due", "name"]), onHiddenChange, onReset });
    const boxes = findAll(tree, (e) => e.type === Checkbox);
    expect(boxes.map((b) => [b.props.checked, Boolean(b.props.disabled)])).toEqual([[true, true], [true, false], [false, false]]);
    boxes[1]!.props.onChange();
    expect(onHiddenChange.mock.calls[0]![0]).toEqual(new Set(["due", "name", "phone"]));
    boxes[2]!.props.onChange();
    expect(onHiddenChange.mock.calls[1]![0]).toEqual(new Set(["name"]));
    findAll(tree, (e) => e.type === Button)[0]!.props.onClick();
    expect(onReset).toHaveBeenCalled();
  });
});
