import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const setInner = vi.fn();
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), useState: (v: unknown) => [v, setInner], useId: () => ":g1:" }));
const { RadioGroup } = await import("./RadioGroup");

const options = [
  { value: "pwsh", label: "PowerShell" },
  { value: "bash", label: "Git Bash", hint: "From Git for Windows" },
  { value: "cmd", label: "Command Prompt", disabled: true },
];

describe("RadioGroup", () => {
  it("is a labelled radiogroup of native radios", () => {
    const html = renderToStaticMarkup(<RadioGroup name="shell" label="Default shell" options={options} value="bash" />);
    expect(html).toContain('role="radiogroup"');
    expect(html).toMatch(/aria-labelledby="[^"]+-label"/);
    expect(html.match(/type="radio"/g)).toHaveLength(3);
    expect(html.match(/name="shell"/g)).toHaveLength(3);
    expect(html).toMatch(/<input type="radio" id="[^"]+-bash"[^>]* checked=""[^>]*value="bash"/);
    expect(html).toContain('data-orientation="horizontal"');
    expect(html).toMatch(/aria-describedby="[^"]+-bash-hint"/);
  });
  it("disables single options or the whole group", () => {
    expect(renderToStaticMarkup(<RadioGroup name="s" aria-label="Shell" options={options} />).match(/ disabled=""/g)).toHaveLength(1);
    const html = renderToStaticMarkup(<RadioGroup name="s" aria-label="Shell" options={options} disabled orientation="vertical" />);
    expect(html.match(/ disabled=""/g)).toHaveLength(3);
    expect(html).toContain('aria-label="Shell"');
    expect(html).toContain('data-orientation="vertical"');
  });
  it("wires onChange", () => {
    const onChange = vi.fn();
    findAll(RadioGroup({ name: "s", options, onChange }), (e) => e.type === "input")[1]!.props.onChange();
    expect(onChange).toHaveBeenCalledWith("bash");
    expect(setInner).toHaveBeenCalledWith("bash");
  });
  it("keeps the plain markup when no option has an icon or a badge", () => {
    const html = renderToStaticMarkup(<RadioGroup name="shell" aria-label="Shell" options={options} />);
    expect(html).not.toContain("term-radio-head");
    expect(html).not.toContain("data-variant");
    expect(html).toContain('<span class="term-radio-text">PowerShell</span>');
  });

  describe("variant card", () => {
    const types = [
      { value: "chat", label: "Chat app", hint: "Answers in a conversation.", icon: "chat" as const },
      { value: "workflow", label: "Workflow", hint: "Runs steps in order.", icon: <svg data-custom="" />, badge: <span className="x-badge">Beta</span> },
      { value: "agent", label: "Agent", hint: "Uses tools on its own.", disabled: true },
    ];
    it("draws native radios as cards with an icon, a title, a badge and a linked description", () => {
      const html = renderToStaticMarkup(<RadioGroup name="type" aria-label="App type" variant="card" columns={2} options={types} value="workflow" />);
      expect(html).toContain('data-variant="card"');
      expect(html).toContain('data-columns="2"');
      expect(html).toContain('role="radiogroup"');
      expect(html.match(/type="radio"/g)).toHaveLength(3);
      expect(html).toMatch(/<input type="radio" id="[^"]+-workflow"[^>]* checked=""[^>]*value="workflow"/);
      expect(html).toContain('<span class="term-radio-icon"><svg class="x-icon"');
      expect(html).toContain('<span class="term-radio-icon"><svg data-custom=""></svg></span>');
      expect(html).toContain('<span class="term-radio-title">Workflow</span><span class="term-radio-badge"><span class="x-badge">Beta</span></span>');
      expect(html).toContain('<span class="term-radio-title">Agent</span>');
      expect(html).toMatch(/aria-describedby="[^"]+-chat-hint"/);
      expect(html).toMatch(/<label class="term-radio" for="[^"]+-agent" data-disabled="">/);
    });
    it("leaves data-columns off for the default variant and when columns is not set", () => {
      expect(renderToStaticMarkup(<RadioGroup name="t" aria-label="t" variant="card" options={types} />)).not.toContain("data-columns");
      expect(renderToStaticMarkup(<RadioGroup name="t" aria-label="t" columns={3} options={types} />)).not.toContain("data-columns");
    });
    it("checked cards are a 1px accent border and a tint; the ring goes around the card; columns apply from sm up", () => {
      const css = readFileSync(new URL("../../styles/inputs.css", import.meta.url), "utf8");
      expect(css).toMatch(/\.term-radios\[data-variant="card"\] \.term-radio:has\(input:checked\) \{ border-color: var\(--x-color-accent\); background: var\(--x-color-accent-soft\); \}/);
      expect(css).toMatch(/\.term-radios\[data-variant="card"\] \.term-radio:has\(input:focus-visible\) \{ outline: 2px solid var\(--x-color-signal\);/);
      expect(css).toMatch(/@media \(min-width: 40rem\)[^{]*\{\s*\.term-radios\[data-variant="card"\]\[data-columns="2"\]/);
      expect(css).not.toMatch(/\.term-radio[^{]*\{[^}]*border-left:/);
    });
  });
});
