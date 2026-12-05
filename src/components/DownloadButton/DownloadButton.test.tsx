import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";

const h = vi.hoisted(() => ({ state: undefined as unknown, set: [] as any[] }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useState: (v: unknown) => {
    const set = vi.fn();
    h.set.push(set);
    return [h.state ?? v, set];
  },
}));
const { DownloadButton } = await import("./DownloadButton");
const { REVOKE_MS, saveBlob, toBlob } = await import("../../internal/download");

const span = (tree: any) => findAll(tree.props.children, (e) => e.type === "span")[0]!;

describe("DownloadButton", () => {
  let link: { click: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn>; href?: string; download?: string; hidden?: boolean };
  let appendChild: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    link = { click: vi.fn(), remove: vi.fn() };
    appendChild = vi.fn();
    vi.stubGlobal("document", { createElement: vi.fn(() => link), body: { appendChild } });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
    h.state = undefined;
    h.set = [];
  });

  it("shows the label with a download icon", () => {
    vi.unstubAllGlobals();
    const html = renderToStaticMarkup(<DownloadButton filename="a.json" build={() => "{}"}>Download collection</DownloadButton>);
    expect(html).toContain('class="btn-secondary x-download-button"');
    expect(html).toContain('data-state="idle"');
    expect(html).toContain('<span aria-live="polite">Download collection</span>');
  });

  it("builds on click, saves the file under its name and goes back to idle", async () => {
    vi.useFakeTimers();
    const build = vi.fn().mockResolvedValue('{"a":1}');
    const el = DownloadButton({ filename: "triage.postman_collection.json", build, type: "application/json", children: "Download" }) as any;
    el.props.onClick();
    expect(h.set[0]).toHaveBeenCalledWith("busy");
    await vi.waitFor(() => expect(link.click).toHaveBeenCalledOnce());
    expect(link.download).toBe("triage.postman_collection.json");
    expect(link.href).toBe("blob:x");
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(link.remove).toHaveBeenCalledOnce();
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0]![0] as Blob;
    expect(blob.type).toBe("application/json");
    expect(await blob.text()).toBe('{"a":1}');
    expect(h.set[0]).toHaveBeenLastCalledWith("idle");
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(REVOKE_MS);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:x");
  });

  it("saves a Blob with its own type", async () => {
    const png = new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" });
    expect(toBlob(png, "text/plain")).toBe(png);
    expect(toBlob("x", "text/csv").type).toBe("text/csv");
    const el = DownloadButton({ filename: "chart.png", build: () => png, children: "Download" }) as any;
    el.props.onClick();
    await vi.waitFor(() => expect(link.click).toHaveBeenCalled());
    expect(URL.createObjectURL).toHaveBeenCalledWith(png);
  });

  it("saves nothing, says it failed and hands the error over when build throws", async () => {
    const onError = vi.fn();
    const boom = new Error("403");
    const el = DownloadButton({ filename: "a", build: () => Promise.reject(boom), onError, children: "Download" }) as any;
    el.props.onClick();
    await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(boom));
    expect(h.set[0]).toHaveBeenLastCalledWith("failed");
    expect(link.click).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it("the failed state reads labels.failed with an alert icon; busy keeps the label", () => {
    h.state = "failed";
    const failed = DownloadButton({ filename: "a", build: () => "", children: "Download", labels: { failed: "Tải thất bại, thử lại" } }) as any;
    expect(failed.props.icon).toBe("alert");
    expect(failed.props["data-state"]).toBe("failed");
    expect(span(failed).props.children).toBe("Tải thất bại, thử lại");
    h.state = "busy";
    const busy = DownloadButton({ filename: "a", build: () => "", children: "Download" }) as any;
    expect(busy.props.busy).toBe(true);
    expect(span(busy).props.children).toBe("Download");
  });

  it("passes variant, size and disabled to the Button", () => {
    const el = DownloadButton({ filename: "a", build: () => "", children: "x", variant: "ghost", size: "sm", disabled: true }) as any;
    expect(el.props).toMatchObject({ variant: "ghost", size: "sm", disabled: true, icon: "download", busy: false });
  });

  it("saveBlob removes the link even when click throws", () => {
    link.click.mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => saveBlob(new Blob(["x"]), "a.txt")).toThrow("blocked");
    expect(link.remove).toHaveBeenCalledOnce();
  });
});
