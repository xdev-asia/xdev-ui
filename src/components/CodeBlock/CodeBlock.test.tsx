import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const setInner = vi.fn();
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useState: (v: unknown) => [v, setInner],
  useRef: (v: unknown) => ({ current: v }),
  useEffect: () => {},
}));
const { CodeBlock } = await import("./CodeBlock");

const code = "claude mcp add xdev -- npx -y -p @xdev-asia/ui xdev-ui-mcp";

describe("CodeBlock", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    setInner.mockClear();
  });
  it("renders the code verbatim with a hidden copy button before hydration", () => {
    const html = renderToStaticMarkup(<CodeBlock code={code} language="bash" />);
    expect(html).toContain('<span class="connect-lang">bash</span>');
    expect(html).toContain('data-copy="idle" hidden=""');
    expect(html).toContain('<span aria-live="polite">Copy</span>');
    expect(html).toContain(`<pre tabindex="0"><code>${code}</code></pre>`);
  });
  it("writes to the clipboard and flips to copied", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    findAll(CodeBlock({ code, onCopy }), (e) => e.type === "button")[0]!.props.onClick();
    await vi.waitFor(() => expect(onCopy).toHaveBeenCalledWith(code));
    expect(writeText).toHaveBeenCalledWith(code);
    expect(setInner).toHaveBeenCalledWith(true);
  });
  it("copies copyText instead of the masked text it shows", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    const tree = CodeBlock({ code: "https://api.telegram.org/bot12••••/getWebhookInfo", copyText: "https://api.telegram.org/bot12345:AAE/getWebhookInfo", onCopy });
    expect(findAll(tree, (e) => e.type === "code")[0]!.props.children).toContain("12••••");
    findAll(tree, (e) => e.type === "button")[0]!.props.onClick();
    await vi.waitFor(() => expect(onCopy).toHaveBeenCalledWith("https://api.telegram.org/bot12345:AAE/getWebhookInfo"));
    expect(writeText).toHaveBeenCalledWith("https://api.telegram.org/bot12345:AAE/getWebhookInfo");
  });
  it("wrap and scroll mark the pre; their CSS wraps prose and caps the height", () => {
    expect(renderToStaticMarkup(<CodeBlock code={code} wrap scroll />)).toContain('<pre tabindex="0" data-wrap="" data-scroll=""><code>');
    const css = readFileSync(new URL("../../styles/display.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.connect-code pre\[data-wrap\] \{ white-space: pre-wrap; overflow-wrap: anywhere; \}/);
    expect(css).toMatch(/\.connect-code pre\[data-scroll\] \{ max-height: 256px; overflow-y: auto; \}/);
  });
  it("stays idle when the clipboard refuses", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    findAll(CodeBlock({ code, onCopy }), (e) => e.type === "button")[0]!.props.onClick();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    await Promise.resolve();
    expect(onCopy).not.toHaveBeenCalled();
    expect(setInner).not.toHaveBeenCalled();
  });
});
