import { expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useId: () => "id", useState: (init: unknown) => [init, vi.fn()] }));
const { SearchPicker } = await import("./SearchPicker");

it("does not pick or clear while an input method composes", () => {
  const onPick = vi.fn();
  const onValueChange = vi.fn();
  const tree = SearchPicker({ label: "Find", value: "ngh", onValueChange, items: [{ id: "a", title: "Alpha" }], onPick });
  const input = findAll(tree, (e) => typeof e.props.onKeyDown === "function")[0]!;
  const ev = (key: string, isComposing: boolean) => ({ key, nativeEvent: { isComposing }, preventDefault: vi.fn(), stopPropagation: vi.fn() });
  const enter = ev("Enter", true);
  input.props.onKeyDown(enter);
  input.props.onKeyDown(ev("Escape", true));
  expect(enter.preventDefault).not.toHaveBeenCalled();
  expect(onPick).not.toHaveBeenCalled();
  expect(onValueChange).not.toHaveBeenCalled();
  input.props.onKeyDown(ev("Enter", false));
  expect(onPick).toHaveBeenCalledWith("a");
});
