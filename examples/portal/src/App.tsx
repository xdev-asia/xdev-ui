import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from "react";
import { AccountMenu, AppShell, BrandMark, Button, ConfirmDialog, MenuButton, NavList, TabStrip, ThemeSwitch, useUnsavedGuard, type IconName } from "@xdev-asia/ui";
import { ME } from "./data/model";
import { useData } from "./data/store";
import { I18nProvider, readLocale, useI18n, type Locale } from "./i18n";
import { Approvals } from "./pages/Approvals";
import { BillingScreen } from "./pages/Billing";
import { RecordScreen } from "./pages/Record";
import { Worklist } from "./pages/Worklist";
import { SCREENS, matchRoute, navigate, pathTo, useRoute, type Screen } from "./router";
import { NotFound } from "./shell/desk";
import { useFocusRescue } from "./shell/focus";
import { NotifyContext, useToasts } from "./shell/notify";
import { closeTab, withTab } from "./shell/tabs";
import { useTheme } from "./theme";

const ICON: Record<Screen, IconName> = { worklist: "list-checks", record: "wrench", billing: "tag", approvals: "check-circle" };
const HOME = pathTo("worklist");

function Desk(): JSX.Element {
  const { t, ui, locale, setLocale } = useI18n();
  const [theme, setTheme] = useTheme();
  const { notify, toasts } = useToasts();
  const data = useData();
  const route = useRoute();
  const [stored, setStored] = useState<string[]>([HOME]);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [counter, setCounter] = useState(2);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [leaving, setLeaving] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  useFocusRescue();

  const tabs = withTab(stored, route);
  useEffect(() => {
    if (tabs !== stored) setStored(tabs);
  }, [tabs, stored]);
  useUnsavedGuard(Object.values(dirty).some(Boolean));

  const nameOf = (path: string): string => {
    const r = matchRoute(path);
    return r.screen === "not-found" ? t("app.notFound") : r.ticket ? `${t(`screens.${r.screen}`)} ${r.ticket}` : t(`screens.${r.screen}`);
  };
  useEffect(() => {
    document.title = `${nameOf(route.path)} · ${t("app.name")}`;
  });

  const close = (path: string): void => {
    const next = closeTab(tabs, path);
    setStored(next.tabs);
    setDirty((d) => ({ ...d, [path]: false }));
    setLeaving(null);
    if (path === route.path) navigate(next.show);
  };
  const askClose = (path: string): void => (dirty[path] ? setLeaving(path) : close(path));
  const markDirty = useMemo(() => {
    const made = new Map<string, (on: boolean) => void>();
    return (path: string) => {
      if (!made.has(path)) made.set(path, (on) => setDirty((d) => (Boolean(d[path]) === on ? d : { ...d, [path]: on })));
      return made.get(path)!;
    };
  }, []);
  // More tabs than fit: the open one is always in sight.
  useEffect(() => {
    strip.current?.querySelector('[role="tab"][aria-selected="true"]')?.closest(".ws-tab")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [route.path, tabs.length, locale]);
  const waiting = data.tickets.filter((x) => x.approval?.state === "pending").length;

  return (
    <NotifyContext.Provider value={notify}>
      <AppShell
        labels={ui.appShell}
        topTheme="dark"
        sideTheme="dark"
        navCollapsed={collapsed}
        onNavCollapsedChange={setCollapsed}
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        toasts={toasts}
        brand={
          <>
            <BrandMark size={20} />
            <span className="desk-brand">{t("app.name")}</span>
          </>
        }
        nav={
          <NavList
            labels={ui.navList}
            value={route.screen}
            onSelect={() => setNavOpen(false)}
            items={SCREENS.map((s) => ({ id: s, label: t(`screens.${s}`), icon: ICON[s], href: `#${pathTo(s)}`, count: s === "approvals" && waiting ? waiting : undefined }))}
          />
        }
        crumbs={<MenuButton variant="ghost" icon="building" portal label={t("app.counter", { n: counter })} menuLabel={t("app.place")} items={[1, 2, 3].map((n) => ({ label: t("app.counter", { n }), checked: n === counter, onSelect: () => setCounter(n) }))} />}
        actions={
          <>
            <Button variant="ghost" size="sm" icon="globe" aria-label={t("app.language")} onClick={() => setLocale(locale === "en" ? "vi" : "en")}>{locale.toUpperCase()}</Button>
            <ThemeSwitch variant="icon" value={theme} onChange={setTheme} labels={ui.themeSwitch} />
            <AccountMenu label={t("app.account")} name={ME} items={[{ label: t("app.counter", { n: counter }), disabled: true }]} />
          </>
        }
      >
        <div className="desk-tabs" ref={strip}>
          <TabStrip
            label={t("app.tabs")}
            labels={ui.tabStrip}
            variant="card"
            onAdd={false}
            selected={route.path}
            onSelect={navigate}
            onClose={askClose}
            tabs={tabs.map((p) => {
              const s = matchRoute(p).screen;
              return { id: p, name: nameOf(p), pinned: p === HOME, dirty: dirty[p], icon: s === "not-found" ? undefined : ICON[s] };
            })}
          />
        </div>
        {/* Every open tab stays mounted and hidden, so its typing, filters and scroll are there when people come back. */}
        {tabs.map((path) => {
          const r = matchRoute(path);
          const active = path === route.path;
          const props = { active, ticket: r.ticket, onClose: () => askClose(path), onDirty: markDirty(path) };
          return (
            <div key={path} className="desk-view" hidden={!active}>
              {r.screen === "worklist" ? <Worklist active={active} /> : r.screen === "record" ? <RecordScreen {...props} /> : r.screen === "billing" ? <BillingScreen {...props} /> : <Approvals onClose={props.onClose} />}
            </div>
          );
        })}
        {route.screen === "not-found" ? <div className="desk-page"><NotFound /></div> : null}
      </AppShell>
      <ConfirmDialog
        open={leaving !== null}
        confirmIcon="close"
        title={t("app.leaveTitle", { name: leaving ? nameOf(leaving) : "" })}
        message={t("app.leaveBody")}
        confirmLabel={t("app.leaveConfirm")}
        labels={{ cancel: t("app.leaveCancel") }}
        onCancel={() => setLeaving(null)}
        onConfirm={() => {
          if (leaving) close(leaving);
        }}
      />
    </NotifyContext.Provider>
  );
}

const LOCALE_KEY = "acme-desk-locale";
function storedLocale(): Locale {
  try {
    return readLocale(window.localStorage.getItem(LOCALE_KEY));
  } catch {
    return "en"; // private mode, or the server
  }
}

export function App(): JSX.Element {
  const [locale, setLocale] = useState<Locale>(storedLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const change = useCallback((next: Locale) => {
    setLocale(next);
    try {
      window.localStorage.setItem(LOCALE_KEY, next);
    } catch {
      /* private mode: the choice lasts for this visit */
    }
  }, []);
  return (
    <I18nProvider locale={locale} onLocaleChange={change}>
      <Desk />
    </I18nProvider>
  );
}
