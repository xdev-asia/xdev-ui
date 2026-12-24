import { expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useId: () => "id" }));
const { SettingsShell } = await import("./SettingsShell");

it("Enter opens the first match, but not while an input method composes", () => {
  const onChange = vi.fn();
  const tree = SettingsShell({ groups: [{ id: "t", label: "Terminal", items: [{ id: "font", label: "Font" }] }], value: "", onChange, query: "font", onQuery() {}, children: null });
  const input = findAll(tree, (e) => typeof e.props.onKeyDown === "function")[0]!;
  const ev = (isComposing: boolean) => ({ key: "Enter", nativeEvent: { isComposing }, preventDefault: vi.fn() });
  input.props.onKeyDown(ev(true));
  expect(onChange).not.toHaveBeenCalled();
  input.props.onKeyDown(ev(false));
  expect(onChange).toHaveBeenCalledWith("font");
});
