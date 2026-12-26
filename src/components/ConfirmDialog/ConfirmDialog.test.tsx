import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findAll } from "../../test-utils";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { Field } from "../Field/Field";

// `live` swaps useState for slots that survive a re-render, so a click can be followed by the next render's tree.
const h = vi.hoisted(() => ({ live: false, slots: [] as unknown[], i: 0 }));
vi.mock("react", async (orig) => {
  const React = await orig<typeof import("react")>();
  return {
    ...React,
    useId: () => "id",
    useState: (init: unknown) => {
      if (!h.live) return React.useState(init);
      const i = h.i++;
      if (!(i in h.slots)) h.slots[i] = init;
      return [h.slots[i], (v: unknown) => void (h.slots[i] = v)];
    },
  };
});
const { ConfirmDialog, confirmErrorText } = await import("./ConfirmDialog");
type Props = import("./ConfirmDialog").ConfirmDialogProps;

const base: Props = { title: "Delete Ward 4?", message: "Its 12 documents go too.", confirmLabel: "Delete", onCancel: () => {}, onConfirm: () => {} };

/** Renders the panel once with the live state and returns the Dialog element it would mount. */
function render(props: Partial<Props> = {}) {
  h.i = 0;
  const outer = ConfirmDialog({ ...base, ...props }) as any;
  const dialog = outer.type(outer.props);
  expect(dialog.type).toBe(Dialog);
  const [cancel, confirm] = findAll(dialog.props.actions, (e) => e.type === Button);
  return { dialog, cancel: cancel!, confirm: confirm!, body: dialog.props.children };
}

describe("ConfirmDialog", () => {
  afterEach(() => {
    h.live = false;
    h.slots = [];
  });

  it("is a modal alertdialog with the message, Cancel first and a danger confirm last", () => {
    const html = renderToStaticMarkup(<ConfirmDialog {...base} />);
    expect(html).toContain('role="alertdialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain("Its 12 documents go too.");
    expect(html).toContain('class="x-icon x-confirm-warn"');
    expect(html.indexOf(">Cancel<")).toBeLessThan(html.indexOf(">Delete<"));
    expect(html).toMatch(/class="btn-danger"[^>]*>.*Delete<\/button>/);
  });

  it("starts on Cancel, or on the type-to-confirm box, even when the message holds a link", () => {
    h.live = true;
    const auto = (props: Partial<Props>) => {
      const { cancel, confirm, body } = render({ message: <a href="#docs">Read more</a>, ...props });
      const field = findAll(body, (e) => e.type === Field)[0];
      return { cancel: Boolean(cancel.props.autoFocus), confirm: Boolean(confirm.props.autoFocus), field: Boolean(field?.props.autoFocus) };
    };
    expect(auto({})).toEqual({ cancel: true, confirm: false, field: false });
    expect(auto({ requireText: "Ward 4" })).toEqual({ cancel: false, confirm: false, field: true });
    // A preview in a page takes no focus.
    expect(auto({ modal: false })).toEqual({ cancel: false, confirm: false, field: false });
    expect(auto({ modal: false, requireText: "Ward 4" })).toEqual({ cancel: false, confirm: false, field: false });
  });

  it("renders nothing while closed", () => {
    expect(ConfirmDialog({ ...base, open: false })).toBeNull();
    expect(renderToStaticMarkup(<ConfirmDialog {...base} open={false} />)).toBe("");
  });

  it("tone default is a primary button with a check and no warning icon", () => {
    h.live = true;
    const { confirm, body } = render({ tone: "default" });
    expect(confirm.props.variant).toBe("primary");
    expect(confirm.props.icon).toBe("check");
    expect(findAll(body, (e) => e.props.className === "x-confirm-warn")).toHaveLength(0);
  });

  it("danger shows a trash icon unless confirmIcon replaces or removes it", () => {
    h.live = true;
    expect(render().confirm.props.icon).toBe("trash");
    expect(render({ confirmIcon: "sign-out" }).confirm.props.icon).toBe("sign-out");
    expect(render({ confirmIcon: null }).confirm.props.icon).toBeUndefined();
  });

  it("is busy while onConfirm is pending and lets the caller close it after success", async () => {
    h.live = true;
    let finish: () => void = () => {};
    const onConfirm = vi.fn(() => new Promise<void>((r) => (finish = r)));
    render({ onConfirm }).confirm.props.onClick();
    const during = render({ onConfirm });
    expect(during.dialog.props.busy).toBe(true);
    expect(during.confirm.props.busy).toBe(true);
    expect(during.cancel.props.disabled).toBe(true);
    // A second click while busy does not run the action again.
    during.confirm.props.onClick();
    expect(onConfirm).toHaveBeenCalledOnce();
    finish();
    await vi.waitFor(() => expect(render({ onConfirm }).dialog.props.busy).toBe(false));
    expect(findAll(render({ onConfirm }).body, (e) => e.props.role === "alert")).toHaveLength(0);
  });

  it("keeps the dialog open with the error message when onConfirm rejects", async () => {
    h.live = true;
    const onCancel = vi.fn();
    const onConfirm = vi.fn().mockRejectedValue(new Error("Session expired. Sign in again."));
    render({ onConfirm, onCancel }).confirm.props.onClick();
    await vi.waitFor(() => expect(render({ onConfirm }).dialog.props.busy).toBe(false));
    const after = render({ onConfirm, onCancel });
    const [alert] = findAll(after.body, (e) => e.props.role === "alert");
    expect(alert!.props.className).toBe("x-confirm-error");
    expect(alert!.props.children).toBe("Session expired. Sign in again.");
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("falls back to labels.error when the failure has no message", () => {
    expect(confirmErrorText(new Error(""), "Failed")).toBe("Failed");
    expect(confirmErrorText({ status: 500 }, "Failed")).toBe("Failed");
    expect(confirmErrorText("Quota exceeded", "Failed")).toBe("Quota exceeded");
    expect(confirmErrorText(new Error("No access"), "Failed")).toBe("No access");
  });

  it("requireText keeps confirm off until the exact text is typed, and Cancel clears it", () => {
    h.live = true;
    const onCancel = vi.fn();
    const props = { requireText: "ward-4 ", onCancel };
    const first = render(props);
    expect(first.confirm.props.disabled).toBe(true);
    const field = findAll(first.body, (e) => e.type === Field)[0]!;
    expect(field.props.label).toBe("Type ward-4  to confirm");
    expect(field.props.autoComplete).toBe("off");
    expect(field.props.spellCheck).toBe(false);
    field.props.onChange({ target: { value: "ward-4" } });
    expect(render(props).confirm.props.disabled).toBe(true);
    field.props.onChange({ target: { value: "ward-4 " } });
    expect(render(props).confirm.props.disabled).toBe(false);
    render(props).cancel.props.onClick();
    expect(onCancel).toHaveBeenCalledOnce();
    expect(render(props).confirm.props.disabled).toBe(true);
    const cleared = findAll(render(props).body, (e) => e.type === Field)[0]!;
    expect(cleared.props.value).toBe("");
  });

  it("does not run onConfirm while locked", () => {
    h.live = true;
    const onConfirm = vi.fn();
    render({ requireText: "x", onConfirm }).confirm.props.onClick();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("requireLabel names the box; labels override every default", () => {
    const html = renderToStaticMarkup(<ConfirmDialog {...base} requireText="ward-4" requireLabel="Knowledge base name" />);
    expect(html).toContain("Knowledge base name");
    const vi_ = renderToStaticMarkup(<ConfirmDialog {...base} requireText="ward-4" labels={{ cancel: "Huỷ", typeToConfirm: (t) => `Gõ ${t} để xác nhận` }} />);
    expect(vi_).toContain(">Huỷ<");
    expect(vi_).toContain("Gõ ward-4 để xác nhận");
    expect(vi_).not.toContain("Cancel");
  });

  it("modal={false} renders the markup in place for previews", () => {
    const html = renderToStaticMarkup(<ConfirmDialog {...base} modal={false} />);
    expect(html).not.toContain("aria-modal");
    expect(html).not.toContain("data-modal");
  });
});
