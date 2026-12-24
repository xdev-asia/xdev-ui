import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ActionBar } from "./ActionBar";
import { fitCount, overflowEntries } from "./fit";

const labelsOf = (html: string): string[] => [...html.matchAll(/<button[^>]*class="btn[^"]*"[^>]*>(.*?)<\/button>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, ""));

describe("fitCount", () => {
  it("shows all when all fit, without room for the More button", () => expect(fitCount([100, 100], 204, 28, 4)).toBe(2));
  it("keeps room for the More button when one does not fit", () => {
    expect(fitCount([100, 100], 203, 28, 4)).toBe(1);
    expect(fitCount([100, 100], 131, 28, 4)).toBe(0);
    expect(fitCount([100, 100, 100], 236, 28, 4)).toBe(2);
  });
  it("shows none in no room", () => expect(fitCount([100], 0, 28, 4)).toBe(0));
});

describe("overflowEntries", () => {
  it("keeps the reason, the shortcut and the on/off state", () => {
    const onSelect = vi.fn();
    expect(overflowEntries([{ id: "a", label: "Print", chord: "F8", onSelect }])).toEqual([{ label: "Print", chord: "F8", disabled: undefined, checked: undefined, onSelect }]);
    expect(overflowEntries([{ id: "a", label: "Print", disabled: true, disabledReason: "Save first" }])[0]).toMatchObject({ label: "Print (Save first)", disabled: true });
    expect(overflowEntries([{ id: "a", label: "Emergency", pressed: false }])[0]).toMatchObject({ checked: false });
  });
  it("turns a split button into a group whose items follow its disabled state", () => {
    const items = [{ label: "Card" }, { type: "separator" as const }];
    expect(overflowEntries([{ id: "p", label: "Print", onSelect: () => {}, items, disabled: true }])).toMatchObject([
      { type: "group", label: "Print" },
      { label: "Print", disabled: true },
      { label: "Card", disabled: true },
      { type: "separator" },
    ]);
    expect(overflowEntries([{ id: "p", label: "Print", items }])).toHaveLength(3);
  });
});

describe("ActionBar", () => {
  it("draws the record commands in one order, whatever order they are given in, with one solid button last", () => {
    const html = renderToStaticMarkup(
      <ActionBar
        label="Intake actions"
        record={{ primary: { label: "Save" }, create: { label: "New" }, delete: { label: "Delete" }, search: { label: "Search" }, close: { label: "Close" } }}
      />,
    );
    expect(labelsOf(html)).toEqual(["Close", "Delete", "Search", "New", "Save"]);
    expect(html.match(/class="btn"/g)).toHaveLength(1);
    expect(html).toContain('role="toolbar" aria-label="Intake actions"');
    expect(html).not.toContain("x-actionbar-start");
  });
  it("puts decisions before the primary one", () => {
    const html = renderToStaticMarkup(
      <ActionBar label="Review" record={{ close: { label: "Close" }, decisions: [{ id: "r", label: "Reject" }, { id: "u", label: "Undo approval" }], primary: { label: "Approve" } }} />,
    );
    expect(labelsOf(html)).toEqual(["Close", "Reject", "Undo approval", "Approve"]);
  });
  it("keeps an unavailable command focusable and ties the reason to it", () => {
    const html = renderToStaticMarkup(<ActionBar label="A" record={{ delete: { label: "Delete", disabled: true, disabledReason: "Nothing to delete yet" } }} />);
    const button = /<button[^>]*>/.exec(html)![0];
    expect(button).toContain('aria-disabled="true"');
    expect(button).not.toContain("disabled=\"\"");
    const tip = /aria-describedby="([^"]+)"/.exec(button)![1];
    expect(html).toMatch(new RegExp(`role="tooltip" id="${tip}"[^>]*>Nothing to delete yet`));
  });
  it("gives the reason on a menu-only command too, and keeps it focusable", () => {
    const html = renderToStaticMarkup(<ActionBar label="A" commands={[{ id: "p", label: "Print", items: [{ label: "Card" }], disabled: true, disabledReason: "Save first" }]} />);
    const button = /<button[^>]*>/.exec(html)![0];
    expect(button).toContain('aria-disabled="true"');
    expect(html).toMatch(/role="tooltip"[^>]*>Save first/);
    expect(button).not.toContain('disabled=""');
  });
  it("shows a shortcut in the tooltip and a toggle as pressed", () => {
    const html = renderToStaticMarkup(<ActionBar label="A" commands={[{ id: "e", label: "Emergency", pressed: true }]} record={{ primary: { label: "Save", chord: "Ctrl+S" } }} />);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toMatch(/role="tooltip"[^>]*>Ctrl\+S</);
  });
  it("splits a command that has both its own action and related ones, and names the arrow", () => {
    const html = renderToStaticMarkup(
      <ActionBar label="A" commands={[{ id: "p", label: "Print", onSelect: () => {}, items: [{ label: "Card" }] }]} labels={{ options: (x) => `${x}: tùy chọn` }} />,
    );
    expect(html).toContain('aria-label="Print: tùy chọn"');
    expect(renderToStaticMarkup(<ActionBar label="A" commands={[{ id: "p", label: "Print", items: [{ label: "Card" }] }]} />)).not.toContain("more options");
  });
  it("hides the More button while every command fits", () => {
    const html = renderToStaticMarkup(<ActionBar label="A" commands={[{ id: "a", label: "Print" }]} />);
    expect(html).toMatch(/data-command="a"><span class="x-tooltip-anchor"[^>]*><button/);
    expect(html).toMatch(/<span class="x-actionbar-item" data-overflow=""><span[^>]*><button[^>]*aria-label="More actions"/);
  });
  it("keeps a busy command focusable and inert", () => {
    const html = renderToStaticMarkup(<ActionBar label="A" record={{ primary: { label: "Save", busy: true } }} />);
    const button = /<button[^>]*>/.exec(html)![0];
    expect(button).toContain('aria-busy="true"');
    expect(button).toContain('aria-disabled="true"');
    expect(button).not.toContain('disabled=""');
    expect(html).not.toContain("tooltip\"");
  });
  it("marks a split command as pressed", () => {
    expect(renderToStaticMarkup(<ActionBar label="A" commands={[{ id: "p", label: "Print", pressed: true, onSelect: () => {}, items: [{ label: "Card" }] }]} />)).toContain('aria-pressed="true"');
  });
  it("marks a bar that spans AppShell's main", () => {
    expect(renderToStaticMarkup(<ActionBar label="A" flush />)).toContain('data-flush=""');
  });
});
