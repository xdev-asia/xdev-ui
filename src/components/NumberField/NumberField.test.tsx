import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const h = vi.hoisted(() => ({ sets: [] as Array<ReturnType<typeof vi.fn>>, seed: [] as unknown[] }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => "id",
  useRef: (v: unknown) => ({ current: v }),
  // The order in the component: focused, draft, told, known.
  useState: (v: unknown) => {
    const i = h.sets.length;
    const set = vi.fn();
    h.sets.push(set);
    return [i in h.seed ? h.seed[i] : v, set];
  },
}));
const { NumberField } = await import("./NumberField");

type Props = Parameters<typeof NumberField>[0];
const base: Props = { label: "Weight", value: 1250.5, decimals: 2, locale: "vi", onChange: () => {} };
const start = (seed: unknown[]): void => {
  h.seed = seed;
  h.sets.length = 0;
};
afterEach(() => start([]));

function tree(props: Partial<Props>, { focused = false, draft = null as string | null, told = false, known = undefined as number | null | undefined } = {}) {
  const p = { ...base, onChange: vi.fn(), ...props };
  start([focused, draft, told, known === undefined ? p.value : known]);
  const t = NumberField(p);
  const input = findAll(t, (e) => e.type === "input" && e.props.type === "text")[0]!;
  const [, setDraft, setTold, setKnown] = h.sets;
  return { t, input, onChange: p.onChange as ReturnType<typeof vi.fn>, setDraft, setTold, setKnown };
}
const html = (props: Partial<Props>, state?: Parameters<typeof tree>[1]): string => renderToStaticMarkup(tree(props, state).t);

describe("NumberField markup", () => {
  it("shows the value grouped, and plain while it is edited", () => {
    expect(tree({}).input.props.value).toBe("1.250,5");
    expect(tree({}, { focused: true }).input.props.value).toBe("1250,5");
    expect(tree({ readOnly: true }, { focused: true }).input.props.value).toBe("1.250,5");
    expect(tree({ value: null }).input.props.value).toBe("");
  });
  it("is a text box, so the wheel and the spinner never change it", () => {
    expect(html({})).toContain('type="text" inputMode="decimal"');
    expect(html({ decimals: 0, value: 5 })).toContain('inputMode="numeric"');
    expect(html({ min: -10 })).toContain('inputMode="text"'); // iOS number pads have no minus
    expect(html({})).not.toContain("onWheel");
  });
  it("describes the box with the unit and the hint", () => {
    const s = html({ unit: "kg", hint: "Without shoes" });
    expect(s).toContain('aria-describedby="x-number-id-unit x-number-id-note"');
    expect(s).toContain('id="x-number-id-unit">kg<');
  });
  it("marks a required field", () => {
    const s = html({ required: true, value: null });
    expect(s).toContain('class="x-label-required"');
    expect(s).toMatch(/<input[^>]*required=""/);
  });
  it("sends the plain number in a form, and nothing while there is a problem", () => {
    expect(html({ name: "w" })).toContain('type="hidden" name="w" value="1250.5"');
    expect(html({ name: "w", value: null }, { draft: "12a" })).toContain('name="w" value=""');
  });
});

describe("NumberField typing", () => {
  it("reports each change, with the problem when there is one", () => {
    const a = tree({});
    a.input.props.onChange({ target: { value: "37,5" } });
    expect(a.onChange).toHaveBeenCalledWith(37.5, null);
    a.input.props.onChange({ target: { value: "" } });
    expect(a.onChange).toHaveBeenLastCalledWith(null, null);
    a.input.props.onChange({ target: { value: "37,555" } });
    expect(a.onChange).toHaveBeenLastCalledWith(null, "decimals");
    expect(a.setDraft).toHaveBeenLastCalledWith("37,555"); // kept as typed: nothing cut or rounded
  });
  it("waits with the message until the box is left", () => {
    expect(html({ value: null }, { draft: "12a", focused: true })).not.toContain("alert");
    expect(html({ value: null }, { draft: "12a", told: true })).toContain('role="alert">Enter a number<');
  });
  it.each([
    [{ decimals: 0 }, "3,5", "Enter a whole number"],
    [{ decimals: 1 }, "3,55", "At most 1 decimal"],
    [{ decimals: 2 }, "3,555", "At most 2 decimals"],
    [{ min: 0, max: 1500 }, "1600", "Enter 0 to 1.500"],
    [{ min: 5 }, "1", "Enter 5 or more"],
    [{ max: 5 }, "6", "Enter 5 or less"],
    [{}, "1234567890123456", "Too many digits"],
  ])("%j says what is wrong with %s", (props, draft, message) => {
    expect(html({ ...props, value: null }, { draft, told: true })).toContain(`>${message}<`);
  });
  it("lets the app's error and hint line work around it", () => {
    const s = html({ value: null, hint: "In kg", error: "Weigh again" }, { draft: "12a", told: true });
    expect(s).toContain(">Weigh again<");
    expect(s).not.toContain("Enter a number");
  });
  it("asks when the text has two readings, and takes the chosen one", () => {
    const a = tree({ value: null }, { draft: "1.250", told: true });
    const s = renderToStaticMarkup(a.t);
    expect(s).toContain("Which number do you mean?");
    const buttons = findAll(a.t, (e) => typeof e.props.onClick === "function");
    expect(buttons.map((b) => b.props.children)).toEqual(["1,25", "1.250"]);
    buttons[1]!.props.onClick();
    expect(a.onChange).toHaveBeenCalledWith(1250, null);
  });
  it("goes back to the grouped value when a usable number is left, and keeps text with a problem", () => {
    const good = tree({ value: 37.5 }, { draft: "37,50" });
    good.input.props.onBlur();
    expect(good.setDraft).toHaveBeenCalledWith(null);
    const bad = tree({ value: null }, { draft: "12a" });
    bad.input.props.onBlur();
    expect(bad.setDraft).not.toHaveBeenCalled();
    expect(bad.setTold).toHaveBeenCalledWith(true);
  });
  it("shows a value set from outside instead of the typed text", () => {
    const a = tree({ value: 5 }, { draft: "12", told: true, known: 12 });
    expect(a.input.props.value).toBe("5");
    expect(a.setKnown).toHaveBeenCalledWith(5);
    expect(a.setDraft).toHaveBeenCalledWith(null);
  });
  it("leaves Enter to an input method that is composing", () => {
    const a = tree({ value: null }, { draft: "12a" });
    a.input.props.onKeyDown({ key: "Enter", nativeEvent: { isComposing: true } });
    expect(a.setTold).not.toHaveBeenCalled();
    a.input.props.onKeyDown({ key: "Enter" });
    expect(a.setTold).toHaveBeenCalledWith(true);
  });
  it("settles on Tab already, so Tab reaches the two choices", () => {
    const a = tree({ value: null }, { draft: "1.250" });
    a.input.props.onKeyDown({ key: "Tab" });
    expect(a.setTold).toHaveBeenCalledWith(true);
  });
});
