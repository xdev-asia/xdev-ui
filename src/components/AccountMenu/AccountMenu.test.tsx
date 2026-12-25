import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ open: false }));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  useId: () => "a1",
  useRef: (v: unknown) => ({ current: v }),
  useEffect: () => {},
  useLayoutEffect: () => {},
  useState: () => [h.open, () => {}],
  useSyncExternalStore: (_s: unknown, _c: () => boolean, server: () => boolean) => server(),
}));
const { AccountMenu } = await import("./AccountMenu");

const items = [{ label: "Hồ sơ", href: "/me" }, { type: "separator" as const }, { label: "Đăng xuất" }];

beforeEach(() => {
  h.open = false;
});

describe("AccountMenu", () => {
  it("closed: one avatar button named by label, the menu is not rendered", () => {
    const html = renderToStaticMarkup(<AccountMenu label="Tài khoản" name="Trần Đức Duy" items={items} />);
    expect(html).toContain('class="x-menubutton x-account-menu"');
    expect(html).toMatch(/<button[^>]*class="ws-icon-btn x-menubutton-avatar"[^>]*aria-label="Tài khoản"/);
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-expanded="false"');
    // `sm` draws the initials at 8px, inside a button that is 40px in a titled top bar and 44px on touch.
    expect(html).toMatch(/class="x-avatar" data-size="md"/);
    expect(html).not.toContain('role="menu"');
  });

  it("open: the menu starts with the person (name and detail), lines up with the end edge, then the items", () => {
    h.open = true;
    const html = renderToStaticMarkup(<AccountMenu label="Tài khoản" name="Trần Đức Duy" detail="quan_tri" items={items} />);
    expect(html).toContain('class="x-menubutton-pop" data-align="end"');
    const head = html.indexOf('<div class="x-menu-head" role="presentation">');
    expect(head).toBeGreaterThan(-1);
    expect(html).toContain('<div class="x-identity" data-size="md">');
    expect(html).toContain('<strong class="x-identity-name">Trần Đức Duy</strong>');
    expect(html).toContain('<span class="x-identity-detail">quan_tri</span>');
    expect(html.indexOf("Đăng xuất")).toBeGreaterThan(head);
    // The header is not an item: only the two items take part in arrow-key focus.
    expect(html.match(/role="menuitem"/g)).toHaveLength(2);
  });
});
