import { useEffect, useId, useLayoutEffect, useRef, type JSX, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { focusFirst, focusableIn, isShown, restoreFocus, trapTarget } from "../../internal/focus";
import { foldMotion } from "../../internal/fold";
import { IconButton } from "../IconButton/IconButton";
import { splitUrgent, toastRegions } from "../Toast/toast-region";

export interface AppShellLabels {
  openNav: string;
  closeNav: string;
  skipToContent: string;
  /** aria-label of the sidebar. */
  nav: string;
  /** Name of the top-bar button that folds the sidebar into a rail of icons. */
  collapseNav: string;
  /** Name of the same button while the sidebar is a rail. */
  expandNav: string;
}

const DEFAULT_LABELS: AppShellLabels = { openNav: "Open navigation", closeNav: "Close navigation", skipToContent: "Skip to content", nav: "Navigation", collapseNav: "Collapse sidebar", expandNav: "Expand sidebar" };

export interface AppShellProps {
  /** Top of the sidebar: BrandMark + product name. */
  brand?: ReactNode;
  /** Sidebar content: one or more NavList. */
  nav: ReactNode;
  /** Bottom of the sidebar: account, version. */
  navFooter?: ReactNode;
  /** Page title at the start of the top bar, usually a `ShellTitle`; the bar grows to fit a description. */
  title?: ReactNode;
  /** Start of the top bar, usually a Breadcrumb. */
  crumbs?: ReactNode;
  /** Width below which the sidebar is a drawer: "md" (768px, default) or "lg" (1024px). */
  drawerBelow?: "md" | "lg";
  /** End of the top bar: search, notifications Popover, account Menu. */
  actions?: ReactNode;
  /** Phone tab bar, usually a `BottomNav`. Shown under `main` below 768px only; the sidebar covers wider screens. */
  bottomNav?: ReactNode;
  children: ReactNode;
  /** Toast elements, stacked bottom-right in a fixed .ws-toasts region. Its live regions are always mounted: a `Toast` with `tone="danger"` is announced assertively, the rest politely. */
  toasts?: ReactNode;
  /** Drawer state below 768px; controlled. */
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
  /**
   * Wide screens: the sidebar as a rail of icons (labels move to titles and stay readable by screen readers).
   * Controlled; with `onNavCollapsedChange` the top bar gets a button that folds and unfolds it. Below the drawer
   * width the sidebar is a drawer as usual and this has no effect.
   */
  navCollapsed?: boolean;
  onNavCollapsedChange?: (collapsed: boolean) => void;
  /** Hides the sidebar and the top bar so the page fills the window (a "focus" or maximized view); Esc is the app's to bind. */
  chromeHidden?: boolean;
  /**
   * Wide screens: no sidebar, the brand moves into the top bar (a "top navigation" layout; put the menu in `crumbs`).
   * Below the drawer width the sidebar is the drawer as usual, so phones keep the whole menu.
   */
  navHidden?: boolean;
  /**
   * "flush" (default): the sidebar, the top bar and the page meet at a line. "sheet": the page and its top bar are one
   * raised sheet with round corners, and the sidebar lies directly on a ground tinted with the accent. Below the drawer
   * width and with `chromeHidden` the page is flush either way.
   */
  frame?: "flush" | "sheet";
  /** Draws the sidebar in this theme whatever the page's theme (a dark sidebar on a light page). */
  sideTheme?: "dark" | "light";
  /** Draws the top bar in this theme whatever the page's theme (a dark bar on a light portal). */
  topTheme?: "dark" | "light";
  /** id of <main>, target of the skip link. Default "main". */
  mainId?: string;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<AppShellLabels>;
  className?: string;
}

export function AppShell({ brand, nav, navFooter, title, crumbs, drawerBelow = "md", actions, bottomNav, children, toasts, navOpen = false, onNavOpenChange, navCollapsed = false, onNavCollapsedChange, chromeHidden = false, navHidden = false, frame = "flush", sideTheme, topTheme, mainId = "main", labels, className }: AppShellProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const sideId = `x-shell-side-${useId()}`;
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const sideRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLButtonElement | null>(null);
  const colRef = useRef<HTMLDivElement | null>(null);
  const close = useRef(onNavOpenChange);
  close.current = onNavOpenChange;
  const shellRef = useRef<HTMLDivElement | null>(null);
  // Sidebar width when the fold button was pressed; only a press animates, not the state restored on load.
  const foldFrom = useRef<number | null>(null);
  useEffect(() => {
    const menu = menuRef.current;
    if (!navOpen || !menu) return;
    const col = colRef.current as (HTMLDivElement & { inert: boolean }) | null;
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (e.key === "Escape") {
        close.current?.(false);
      } else if (e.key === "Tab") {
        const items = [backdropRef.current, ...focusableIn(sideRef.current)].filter((x): x is HTMLElement => x != null);
        const target = trapTarget(items, document.activeElement, e.shiftKey);
        if (target) {
          e.preventDefault();
          target.focus();
        }
      }
    };
    // `navOpen` can be true while the sidebar stands beside the page: the window was widened, or the app set it there.
    // Only a drawer covers the page and holds the focus, and it is a drawer exactly while the menu button is shown.
    let drawer = false;
    const release = (): void => {
      drawer = false;
      document.removeEventListener("keydown", onKey);
      if (col) col.inert = false;
    };
    const sync = (): void => {
      if (isShown(menu) === drawer) return;
      if (drawer) {
        // The sidebar stays, and so does focus in it. The backdrop goes, and focus on it would fall to the body.
        const at = document.activeElement;
        if (!at || at === document.body || at === backdropRef.current) focusFirst(sideRef.current);
        release();
      } else {
        drawer = true;
        if (!sideRef.current?.contains(document.activeElement)) focusFirst(sideRef.current);
        if (col) col.inert = true;
        document.addEventListener("keydown", onKey);
      }
    };
    sync();
    // Fires when the button appears or goes, whatever the reason: a turned tablet, a resized window, `chromeHidden`.
    // The column too: a button that goes before the first frame has no size to report, and would be missed.
    const seen = typeof ResizeObserver === "function" ? new ResizeObserver(sync) : null;
    seen?.observe(menu);
    if (col) seen?.observe(col);
    return () => {
      seen?.disconnect();
      if (!drawer) return;
      release();
      restoreFocus(menu);
    };
  }, [navOpen]);
  // Before paint, so the snapped grid is never seen: the column starts where it was and slides into place.
  useLayoutEffect(() => {
    const from = foldFrom.current;
    foldFrom.current = null;
    const shell = shellRef.current;
    const side = sideRef.current;
    const col = colRef.current;
    if (from == null || !shell || !side || !col) return undefined;
    return foldMotion(shell, side, col, from);
  }, [navCollapsed]);
  // In a rail only icons show; each item's label (still read by screen readers) becomes its hover title.
  useEffect(() => {
    const side = sideRef.current;
    if (!side) return;
    for (const item of side.querySelectorAll<HTMLElement>(".settings-nav-item")) {
      const label = item.querySelector(".settings-nav-label")?.textContent?.trim();
      if (navCollapsed && label) item.setAttribute("title", label);
      else if (item.getAttribute("title") === label) item.removeAttribute("title");
    }
  });
  return (
    <div className={cx("x-shell x-ws", className)} ref={shellRef} data-nav-open={navOpen ? "true" : undefined} data-bottom-nav={bottomNav ? "" : undefined} data-titled={title ? "" : undefined} data-drawer={drawerBelow === "lg" ? "lg" : undefined} data-nav-collapsed={navCollapsed ? "" : undefined} data-chrome-hidden={chromeHidden ? "" : undefined} data-nav-hidden={navHidden ? "" : undefined} data-frame={frame === "sheet" ? "sheet" : undefined}>
      <a
        className="x-skip-link"
        href={`#${mainId}`}
        onClick={(e) => {
          // Focus the region without touching location.hash, which hash-routed apps own.
          e.preventDefault();
          document.getElementById(mainId)?.focus();
        }}
      >
        {l.skipToContent}
      </a>
      {navOpen ? <button type="button" ref={backdropRef} className="x-shell-backdrop" aria-label={l.closeNav} onClick={() => onNavOpenChange?.(false)} /> : null}
      <aside className="x-shell-side" id={sideId} ref={sideRef} aria-label={l.nav} data-theme={sideTheme}>
        {brand ? <div className="x-shell-brand">{brand}</div> : null}
        <div className="x-shell-nav">
          {nav}
        </div>
        {navFooter ? <div className="x-shell-side-foot">{navFooter}</div> : null}
      </aside>
      <div className="x-shell-col" ref={colRef}>
        <header className="x-shell-top" data-theme={topTheme}>
          <IconButton
            icon="menu"
            label={navOpen ? l.closeNav : l.openNav}
            className="x-shell-menu"
            ref={menuRef}
            aria-controls={sideId}
            aria-expanded={navOpen}
            onClick={() => onNavOpenChange?.(!navOpen)}
          />
          {navHidden && brand ? <div className="x-shell-top-brand">{brand}</div> : null}
          {onNavCollapsedChange && !navHidden ? (
            <IconButton
              icon={navCollapsed ? "sidebar-expand" : "sidebar-collapse"}
              label={navCollapsed ? l.expandNav : l.collapseNav}
              className="x-shell-collapse"
              aria-controls={sideId}
              aria-expanded={!navCollapsed}
              onClick={() => {
                foldFrom.current = sideRef.current?.getBoundingClientRect().width ?? null;
                onNavCollapsedChange(!navCollapsed);
              }}
            />
          ) : null}
          {title ? <div className="x-shell-heading">{title}</div> : null}
          <div className="x-shell-crumbs">{crumbs}</div>
          <div className="x-shell-actions">{actions}</div>
        </header>
        <main className="x-shell-main" id={mainId} tabIndex={-1}>
          {children}
        </main>
        {bottomNav ? <div className="x-shell-bottom">{bottomNav}</div> : null}
      </div>
      <div className="x-shell-toasts ws-toasts">
        {toastRegions(splitUrgent(toasts))}
      </div>
    </div>
  );
}
