import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { Button } from "../Button/Button";

const h = vi.hoisted(() => ({ client: false }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => "id",
  useEffect: () => {},
  useRef: (v: unknown) => ({ current: v }),
  useSyncExternalStore: (_s: unknown, client: () => boolean, server: () => boolean) => (h.client ? client() : server()),
}));
vi.mock("react-dom", () => ({ createPortal: (node: unknown, target: unknown) => createElement("x-portal", { target }, node as never) }));
const { FormDialog } = await import("./FormDialog");
const noop = (): void => {};

describe("FormDialog", () => {
  it("is a labelled modal form with a submit button last", () => {
    const html = renderToStaticMarkup(<FormDialog title="New user" description="They get an email" onSubmit={noop} onCancel={noop} />);
    expect(html).toContain('<form class="dialog x-form-dialog"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-labelledby="x-fdialog-id"');
    expect(html).toContain('aria-describedby="x-fdialog-d-id"');
    expect(html).toMatch(/Cancel<\/button><button type="submit" class="btn">Save<\/button>/);
  });
  it("puts the submit button first below 640px, where it is drawn on top", () => {
    h.client = true;
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
    try {
      const html = renderToStaticMarkup(<FormDialog title="New user" onSubmit={noop} onCancel={noop} />);
      expect(html).toMatch(/<div class="dialog-actions" data-reversed=""><button type="submit" class="btn">Save<\/button><button[^>]*>Cancel<\/button><\/div>/);
    } finally {
      h.client = false;
      vi.unstubAllGlobals();
    }
  });
  it("submitLabel names the action", () => {
    expect(renderToStaticMarkup(<FormDialog title="x" submitLabel="Create user" onSubmit={noop} onCancel={noop} />)).toContain(">Create user</button>");
  });
  it("busy stops both buttons, shows saving and ignores cancel and submit", () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    const html = renderToStaticMarkup(<FormDialog title="x" busy onSubmit={onSubmit} onCancel={onCancel} />);
    expect(html).toContain('aria-busy="true"');
    // Cancel is disabled; the submit button was just pressed and keeps the focus.
    expect(html.match(/ disabled=""/g)).toHaveLength(1);
    expect(html).toMatch(/<button type="submit"[^>]* aria-disabled="true" aria-busy="true">/);
    expect(html).toContain("Saving");
    const tree = FormDialog({ title: "x", busy: true, onSubmit, onCancel });
    tree.props.onKeyDown({ key: "Escape", stopPropagation: noop });
    const form = tree.props.children;
    const e = { preventDefault: vi.fn() };
    form.props.onSubmit(e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });
  it("submit prevents navigation and calls onSubmit; cancel calls onCancel", () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    const tree = FormDialog({ title: "x", onSubmit, onCancel });
    const e = { preventDefault: vi.fn() };
    tree.props.children.props.onSubmit(e);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledWith(e);
    findAll(tree, (el) => el.type === Button)[0]!.props.onClick();
    expect(onCancel).toHaveBeenCalledOnce();
  });
  it("shows a form error as an alert", () => {
    expect(renderToStaticMarkup(<FormDialog title="x" error="Email already used" onSubmit={noop} onCancel={noop} />)).toContain(
      '<p class="x-form-dialog-error" role="alert">Email already used</p>',
    );
  });
  it("formId renders no form; the submit button targets the external form", () => {
    const html = renderToStaticMarkup(
      <FormDialog title="Edit" formId="user-form" onCancel={noop}>
        <form id="user-form" />
      </FormDialog>,
    );
    expect(html).toContain('<div class="dialog x-form-dialog"');
    expect(html.match(/<form/g)).toHaveLength(1);
    expect(html).toMatch(/<button type="submit" class="btn" form="user-form">Save<\/button>/);
  });
  it("grid children can shrink (min-width: 0)", () => {
    const css = readFileSync(resolve(__dirname, "../../styles/overlays.css"), "utf8");
    expect(css).toMatch(/\.x-form-dialog-fields > \* \{[^}]*min-width: 0/);
  });
  it("a tall form scrolls inside the viewport instead of spilling past it", () => {
    const css = readFileSync(resolve(__dirname, "../../styles/overlays.css"), "utf8");
    const rule = css.match(/\n\.dialog \{[^}]*\}/)?.[0] ?? "";
    expect(rule).toMatch(/max-height: calc\(100dvh - 2 \* var\(--x-space-6\)\)/);
    expect(rule).toMatch(/overflow-y: auto/);
    expect(rule).toMatch(/overscroll-behavior: contain/);
  });
  describe("portal", () => {
    afterEach(() => {
      h.client = false;
      vi.unstubAllGlobals();
    });
    const mounted = () => {
      h.client = true;
      const body = { tag: "body" };
      vi.stubGlobal("document", { body });
      return body;
    };
    it("renders into document.body once mounted", () => {
      const body = mounted();
      const tree = FormDialog({ title: "x", onSubmit: noop, onCancel: noop }) as any;
      expect(tree.type).toBe("x-portal");
      expect(tree.props.target).toBe(body);
      expect(tree.props.children.props.className).toBe("dialog-backdrop");
    });
    it("portal={false}, the server render and a non-modal preview stay in place", () => {
      expect(renderToStaticMarkup(<FormDialog title="x" onSubmit={noop} onCancel={noop} />)).toMatch(/^<div class="dialog-backdrop"/);
      mounted();
      expect((FormDialog({ title: "x", onSubmit: noop, onCancel: noop, portal: false }) as any).props.className).toBe("dialog-backdrop");
      expect((FormDialog({ title: "x", onSubmit: noop, onCancel: noop, modal: false }) as any).props.className).toBe("dialog-backdrop");
    });
  });
});
