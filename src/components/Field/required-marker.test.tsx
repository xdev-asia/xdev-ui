import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Field } from "./Field";
import { Combobox } from "../Combobox/Combobox";
import { DatePicker } from "../DatePicker/DatePicker";
import { RadioGroup } from "../RadioGroup/RadioGroup";
import { Select } from "../Select/Select";
import { Textarea } from "../Textarea/Textarea";

const MARK = '<span class="x-label-required" aria-hidden="true">*</span>';

describe("required marker", () => {
  it("Field, Textarea and Select draw an aria-hidden asterisk when required", () => {
    expect(renderToStaticMarkup(<Field label="Name" required />)).toContain(MARK);
    expect(renderToStaticMarkup(<Textarea label="Notes" required />)).toContain(MARK);
    expect(renderToStaticMarkup(<Select label="Role" required options={[{ value: "a", label: "A" }]} />)).toContain(MARK);
  });

  it("keeps required on the control, so assistive tech hears it once", () => {
    expect(renderToStaticMarkup(<Field label="Name" required />)).toMatch(/<input[^>]*required/);
    expect(renderToStaticMarkup(<Textarea label="Notes" required />)).toMatch(/<textarea[^>]*required/);
  });

  it("draws nothing when not required", () => {
    expect(renderToStaticMarkup(<Field label="Name" />)).not.toContain("x-label-required");
    expect(renderToStaticMarkup(<Textarea label="Notes" />)).not.toContain("x-label-required");
  });
});

describe("required on composite inputs", () => {
  const none = (): void => {};
  const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }];

  it("Combobox marks the label and blocks a native submit only while nothing is chosen", () => {
    const empty = renderToStaticMarkup(<Combobox label="Diagnosis" required value={null} onChange={none} options={options} />);
    expect(empty).toContain(MARK);
    expect(empty).toMatch(/<input[^>]* required=""[^>]* aria-required="true"/);
    const chips = renderToStaticMarkup(<Combobox label="Tags" required multiple value={["a"]} onChange={none} options={options} />);
    expect(chips).toContain('aria-required="true"');
    expect(chips).not.toContain('required=""');
  });

  it("DatePicker marks the label and requires the text box", () => {
    const html = renderToStaticMarkup(<DatePicker label="Due" required value={null} onChange={none} today="2026-12-24" />);
    expect(html).toContain(MARK);
    expect(html).toMatch(/<input[^>]* required=""/);
  });

  it("RadioGroup marks the group and chooses nothing by itself", () => {
    const html = renderToStaticMarkup(<RadioGroup name="level" label="Level" required options={options} />);
    expect(html).toContain(MARK);
    expect(html).toMatch(/role="radiogroup"[^>]*aria-required="true"/);
    expect(html.match(/type="radio"[^>]*required=""/g)).toHaveLength(2);
    expect(html).not.toContain("checked");
  });

  it("draws nothing when not required", () => {
    const html = renderToStaticMarkup(<><Combobox label="A" value={null} onChange={none} options={options} /><DatePicker label="B" value={null} onChange={none} today="2026-12-24" /><RadioGroup name="c" label="C" options={options} /></>);
    expect(html).not.toContain("required");
  });
});

describe("Textarea hideLabel", () => {
  it("keeps the label for screen readers only", () => {
    const html = renderToStaticMarkup(<Textarea label="Message" hideLabel />);
    expect(html).toContain('class="x-label x-sr-only"');
    expect(html).toContain(">Message<");
  });
});

describe("error line", () => {
  it("is announced (role=alert) when it is an error, and silent when it is a hint", () => {
    expect(renderToStaticMarkup(<Field label="Name" error="Required" />)).toMatch(/<small[^>]*role="alert"[^>]*>Required</);
    expect(renderToStaticMarkup(<Textarea label="Notes" error="Too long" />)).toMatch(/<small[^>]*role="alert"[^>]*>Too long</);
    expect(renderToStaticMarkup(<Select label="Role" error="Pick one" options={[]} />)).toMatch(/<small[^>]*role="alert"[^>]*>Pick one</);
    expect(renderToStaticMarkup(<Field label="Name" hint="Shown" />)).not.toContain('role="alert"');
  });
});
