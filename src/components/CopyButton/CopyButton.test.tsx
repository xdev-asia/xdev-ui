import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { Button } from "../Button/Button";

const h = vi.hoisted(() => ({ states: [] as unknown[], set: [] as any[] }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  // Each useState call gets the value queued in h.states (else its initial value) and a spy setter.
  useState: (v: unknown) => {
    const i = h.set.length;
    const set = vi.fn();
    h.set.push(set);
    return [i < h.states.length ? h.states[i] : v, set];
  },
  useRef: (v: unknown) => ({ current: v }),
  useEffect: () => {},
}));
const { CopyButton } = await import("./CopyButton");
const { COPIED_MS, canWriteClipboard } = await import("../../internal/clipboard");

const button = (tree: unknown) => findAll(tree as never, (e) => e.type === Button)[0] ?? (tree as any);

describe("CopyButton", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    h.states = [];
    h.set = [];
  });

  it("is hidden in the server markup until the clipboard is known to work", () => {
    const html = renderToStaticMarkup(<CopyButton value="sk-123" />);
    expect(html).toContain("hidden");
    expect(html).toContain('data-copy="idle"');
    expect(html).toContain('<span aria-live="polite">Copy</span>');
    expect(html).toContain('class="btn-secondary x-copy-button"');
  });

  it("shows once the clipboard exists, and reads Copied with a check after a copy", () => {
    h.states = [true, true];
    const el = button(CopyButton({ value: "sk-123", labels: { copy: "Sao chép", copied: "Đã sao chép" } }));
    expect(el.props.hidden).toBe(false);
    expect(el.props.icon).toBe("check");
    expect(el.props["data-copy"]).toBe("copied");
    expect(findAll(el.props.children, (e) => e.type === "span")[0]!.props.children).toBe("Đã sao chép");
  });

  it("writes the exact value, flips to copied and calls onCopy", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    button(CopyButton({ value: "real-token", onCopy })).props.onClick();
    await vi.waitFor(() => expect(onCopy).toHaveBeenCalledWith("real-token"));
    expect(writeText).toHaveBeenCalledWith("real-token");
    expect(h.set[1]).toHaveBeenCalledWith(true);
  });

  it("stays idle when the clipboard refuses", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const onCopy = vi.fn();
    button(CopyButton({ value: "x", onCopy })).props.onClick();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    await Promise.resolve();
    expect(onCopy).not.toHaveBeenCalled();
    expect(h.set[1]).not.toHaveBeenCalled();
  });

  it("passes variant, size and disabled to the Button", () => {
    const el = button(CopyButton({ value: "x", variant: "ghost", size: "sm", disabled: true }));
    expect(el.props).toMatchObject({ variant: "ghost", size: "sm", disabled: true, icon: "copy" });
  });

  it("reads Copied for two seconds and detects the clipboard API", () => {
    expect(COPIED_MS).toBe(2000);
    vi.stubGlobal("navigator", {});
    expect(canWriteClipboard()).toBe(false);
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.resolve() } });
    expect(canWriteClipboard()).toBe(true);
  });
});
