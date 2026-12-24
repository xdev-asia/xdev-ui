import { useEffect, useRef, useState, type JSX } from "react";
import { ActionBar, Banner, Button, Card, ConfirmDialog, DataTable, EmptyState, Field, FormSection, IconButton, Select, StatusDot, useUnsavedGuard } from "@xdev-asia/ui";
import { useI18n, type MessageKey } from "../i18n";
import { focusFirstInvalid } from "../parts/focus";
import { navigate, hrefFor } from "../router";
import { useNotify } from "../shell/notify";

/**
 * A dense portal screen: every command in one ActionBar, labels before their controls, forms and services beside a
 * live room list. IntakePage turns on the portal ground and compact density for as long as it is open; a real portal
 * sets both on <html> once.
 */

export const DEPARTMENTS = ["general", "repair", "advice"] as const;
export type Department = (typeof DEPARTMENTS)[number];
export const SERVICES = { check: 150000, clean: 200000, part: 480000 } as const;
export type ServiceId = keyof typeof SERVICES;

export interface Line {
  id: ServiceId;
  quantity: number;
}
export interface Visit {
  /** Given by the server on the first save; empty until then. */
  number: string;
  code: string;
  name: string;
  birth: string;
  phone: string;
  idCard: string;
  address: string;
  reason: string;
  department: Department | "";
  room: string;
  payer: "self" | "company";
  company: string;
  contract: string;
  urgent: boolean;
  lines: Line[];
}
export interface Room {
  id: string;
  waiting: number;
  capacity: number;
}

export const EMPTY_VISIT: Visit = { number: "", code: "", name: "", birth: "", phone: "", idCard: "", address: "", reason: "", department: "", room: "", payer: "self", company: "", contract: "", urgent: false, lines: [] };
export const ROOMS: Room[] = [
  { id: "A1", waiting: 2, capacity: 20 },
  { id: "A2", waiting: 16, capacity: 20 },
  { id: "B1", waiting: 20, capacity: 20 },
  { id: "B2", waiting: 0, capacity: 12 },
];

/** Pure: errors that stop a save. */
export function validateVisit(v: Visit): Partial<Record<"name" | "reason" | "department", MessageKey>> {
  const e: Partial<Record<"name" | "reason" | "department", MessageKey>> = {};
  if (!v.name.trim()) e.name = "intake.nameRequired";
  if (!v.reason.trim()) e.reason = "intake.reasonRequired";
  if (!v.department) e.department = "intake.departmentRequired";
  return e;
}

/** Pure: one more of a service; the same service twice is one line with a higher quantity. */
export function addLine(lines: readonly Line[], id: ServiceId): Line[] {
  return lines.some((l) => l.id === id) ? lines.map((l) => (l.id === id ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { id, quantity: 1 }];
}

export const totalOf = (lines: readonly Line[]): number => lines.reduce((sum, l) => sum + SERVICES[l.id] * l.quantity, 0);

/** Pure: full at capacity, busy from three quarters. */
export function roomLoad(r: Room): "free" | "busy" | "full" {
  return r.waiting >= r.capacity ? "full" : r.waiting >= r.capacity * 0.75 ? "busy" : "free";
}
const LOAD_TONE = { free: "ok", busy: "warn", full: "danger" } as const;

export interface IntakeViewProps {
  saved: Visit;
  rooms: Room[];
  /** Resolves to the stored visit, with its number. */
  onSave: (next: Visit) => Promise<Visit>;
  onNew: () => void;
  onDelete: () => void;
  onClose: () => void;
  onNotice: (key: MessageKey, vars?: Record<string, string | number>) => void;
  /** Starting draft, for tests and screenshots. */
  initialDraft?: Visit;
  initialTried?: boolean;
  initialFailed?: boolean;
}

export function IntakeView({ saved, rooms, onSave, onNew, onDelete, onClose, onNotice, initialDraft, initialTried = false, initialFailed = false }: IntakeViewProps): JSX.Element {
  const { t, ui, num } = useI18n();
  const [draft, setDraft] = useState(initialDraft ?? saved);
  const [tried, setTried] = useState(initialTried);
  const [failed, setFailed] = useState(initialFailed);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const scan = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const { confirmLeave } = useUnsavedGuard(dirty, t("intake.leave"), { guardLinks: true });
  const errors = tried ? validateVisit(draft) : {};
  const set = (patch: Partial<Visit>): void => setDraft((d) => ({ ...d, ...patch }));
  const isSaved = draft.number !== "";
  const company = draft.payer === "company";

  const save = (): void => {
    if (busy) return;
    const wrong = Object.keys(validateVisit(draft)).length;
    if (wrong) {
      setTried(true);
      onNotice(wrong === 1 ? "intake.fixOne" : "intake.fixMany", { count: wrong });
      return focusFirstInvalid(root.current);
    }
    setBusy(true);
    setFailed(false);
    onSave({ ...draft, name: draft.name.trim() }).then(setDraft, () => setFailed(true)).finally(() => setBusy(false));
  };
  const create = (): void => {
    if (confirmLeave()) onNew();
  };
  const find = (): void => {
    scan.current?.focus();
    onNotice("intake.searchHint");
  };

  // Shortcuts shown in the bar. The latest handlers are read through a ref so the listener is added once.
  const keys = useRef({ save, create, find });
  keys.current = { save, create, find };
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (document.querySelector('[aria-modal="true"]')) return;
      const run = (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s" ? keys.current.save : e.key === "F8" ? keys.current.create : e.key === "F9" && !e.altKey && !e.ctrlKey ? keys.current.find : null;
      if (!run) return;
      e.preventDefault();
      run();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const printed = (): void => onNotice("intake.printed");
  const addService = (id: ServiceId): void => set({ lines: addLine(draft.lines, id) });
  const serviceItems = (Object.keys(SERVICES) as ServiceId[]).map((id) => ({ label: t(`intake.names.${id}`), onSelect: () => addService(id) }));

  return (
    <div className="app-desk" ref={root}>
      <h1 className="x-sr-only">{t("intake.title")}</h1>
      <ActionBar
        flush
        label={t("intake.actions")}
        labels={ui.actionBar}
        commands={[
          { id: "service", label: t("intake.addService"), icon: "list-checks", items: serviceItems },
          { id: "print", label: t("intake.print"), icon: "tag", disabled: !isSaved, disabledReason: t("intake.needSaved"), onSelect: printed, items: [{ label: t("intake.printCard"), onSelect: printed }, { label: t("intake.printForm"), onSelect: printed }] },
          { id: "urgent", label: t("intake.urgent"), icon: "zap", pressed: draft.urgent, onSelect: () => set({ urgent: !draft.urgent }) },
          { id: "history", label: t("intake.history"), icon: "history", disabled: !draft.name.trim(), disabledReason: t("intake.needCustomer"), onSelect: () => onNotice("intake.historyDone") },
        ]}
        record={{
          close: { label: t("intake.close"), icon: "close", onSelect: () => confirmLeave() && onClose() },
          delete: { label: t("intake.remove"), icon: "trash", disabled: !isSaved, disabledReason: t("intake.needSaved"), onSelect: () => setAsking(true) },
          search: { label: t("intake.search"), icon: "search", chord: "F9", onSelect: find },
          create: { label: t("intake.create"), icon: "plus", chord: "F8", onSelect: create },
          primary: { label: t("intake.save"), icon: "save", chord: "Ctrl+S", busy, onSelect: save },
        }}
      />
      {/* Stays until the next save: a message that leaves by itself can be missed, and the visit would look saved. */}
      {failed ? (
        <Banner tone="danger" title={t("intake.saveFailed")} action={<Button variant="secondary" onClick={save}>{t("app.retry")}</Button>}>
          {t("intake.saveFailedHint")}
        </Banner>
      ) : null}
      <FormSection title={<span className="app-desk-title">{t("intake.customer")} {draft.urgent ? <StatusDot tone="danger" label={t("intake.urgent")} /> : null}</span>} columns={4} labelSide="start">
        <Field ref={scan} label={t("intake.code")} name="code" mono autoComplete="off" spellCheck={false} placeholder={t("intake.codePlaceholder")} value={draft.code} onChange={(e) => set({ code: e.target.value })} />
        <Field label={t("intake.name")} name="name" autoComplete="off" required value={draft.name} onChange={(e) => set({ name: e.target.value })} error={errors.name ? t(errors.name) : undefined} />
        <Field label={t("intake.birth")} name="birth" inputMode="numeric" maxLength={4} autoComplete="off" value={draft.birth} onChange={(e) => set({ birth: e.target.value })} />
        <Field label={t("intake.phone")} name="phone" type="tel" inputMode="tel" autoComplete="off" value={draft.phone} onChange={(e) => set({ phone: e.target.value })} />
        <Field label={t("intake.idCard")} name="idCard" autoComplete="off" value={draft.idCard} onChange={(e) => set({ idCard: e.target.value })} />
        <Field label={t("intake.address")} name="address" autoComplete="off" value={draft.address} onChange={(e) => set({ address: e.target.value })} />
      </FormSection>
      <div className="app-desk-body">
        <div className="app-desk-main">
          <div className="app-desk-forms">
            <FormSection title={t("intake.visit")} labelSide="start">
              <Field label={t("intake.number")} name="number" readOnly value={draft.number} placeholder={t("intake.numberEmpty")} />
              <Field label={t("intake.reason")} name="reason" autoComplete="off" required value={draft.reason} onChange={(e) => set({ reason: e.target.value })} error={errors.reason ? t(errors.reason) : undefined} />
              <Select
                label={t("intake.department")}
                name="department"
                required
                value={draft.department}
                onChange={(e) => set({ department: e.target.value as Visit["department"] })}
                error={errors.department ? t(errors.department) : undefined}
                options={[{ value: "", label: t("intake.departmentNone") }, ...DEPARTMENTS.map((d) => ({ value: d, label: t(`intake.departments.${d}`) }))]}
              />
              <Field label={t("intake.room")} name="room" readOnly value={draft.room} placeholder={t("intake.roomNone")} />
            </FormSection>
            <FormSection title={t("intake.payment")} labelSide="start">
              <Select label={t("intake.payer")} name="payer" value={draft.payer} onChange={(e) => set({ payer: e.target.value as Visit["payer"] })} options={(["self", "company"] as const).map((p) => ({ value: p, label: t(`intake.payers.${p}`) }))} />
              <Field label={t("intake.company")} name="company" autoComplete="off" disabled={!company} value={draft.company} onChange={(e) => set({ company: e.target.value })} />
              <Field label={t("intake.contract")} name="contract" autoComplete="off" disabled={!company} hint={company ? undefined : t("intake.contractOff")} value={draft.contract} onChange={(e) => set({ contract: e.target.value })} />
            </FormSection>
          </div>
          <Card
            title={t("intake.services")}
            headingLevel={2}
            flush
            className="app-desk-fill"
            actions={
              <span className="app-desk-total">
                {t("intake.total")} <strong>{num(totalOf(draft.lines))}</strong>
              </span>
            }
          >
            <DataTable
              caption={t("intake.services")}
              labels={ui.dataTable}
              rows={draft.lines}
              rowKey={(l) => l.id}
              rowLabel={(l) => t(`intake.names.${l.id}`)}
              columns={[
                { key: "service", header: t("intake.service"), cell: (l) => t(`intake.names.${l.id}`) },
                { key: "price", header: t("intake.price"), align: "end", hideNarrow: true, cell: (l) => num(SERVICES[l.id]) },
                { key: "quantity", header: t("intake.quantity"), align: "end", cell: (l) => num(l.quantity) },
                { key: "amount", header: t("intake.amount"), align: "end", cell: (l) => num(SERVICES[l.id] * l.quantity) },
                {
                  key: "remove",
                  header: <span className="x-sr-only">{t("intake.remove")}</span>,
                  width: "min",
                  cell: (l) => <IconButton icon="trash" size="sm" label={t("intake.removeLine", { name: t(`intake.names.${l.id}`) })} onClick={() => set({ lines: draft.lines.filter((x) => x.id !== l.id) })} />,
                },
              ]}
              empty={<EmptyState title={t("intake.noServices")} hint={t("intake.noServicesHint")} actions={<Button size="sm" icon="plus" onClick={() => addService("check")}>{t("intake.names.check")}</Button>} />}
            />
          </Card>
        </div>
        <Card title={t("intake.rooms")} headingLevel={2} flush className="app-desk-fill">
          {rooms.map((r) => {
            const load = roomLoad(r);
            return (
              <button key={r.id} type="button" className="app-desk-room" aria-pressed={draft.room === r.id} disabled={load === "full"} onClick={() => set({ room: r.id })}>
                <span className="app-desk-room-line">
                  <span translate="no">{r.id}</span>
                  <StatusDot tone={LOAD_TONE[load]} label={t(`intake.${load}`)} />
                </span>
                <span className="app-muted">{t("intake.load", { waiting: num(r.waiting), capacity: num(r.capacity) })}</span>
              </button>
            );
          })}
        </Card>
      </div>
      <ConfirmDialog
        open={asking}
        title={t("intake.deleteTitle", { number: draft.number })}
        message={t("intake.deleteBody", { name: draft.name })}
        confirmLabel={t("intake.remove")}
        labels={{ cancel: t("intake.cancel") }}
        onCancel={() => setAsking(false)}
        onConfirm={onDelete}
      />
    </div>
  );
}

export function IntakePage(): JSX.Element {
  const notify = useNotify();
  const { t } = useI18n();
  const [saved, setSaved] = useState<Visit>(EMPTY_VISIT);
  // A new key starts a clean form; saving keeps the form and the focus.
  const [form, setForm] = useState(0);
  const next = useRef(1);

  useEffect(() => {
    const html = document.documentElement;
    const before = { ground: html.dataset.ground, density: html.dataset.density };
    html.dataset.ground = "portal";
    html.dataset.density = "compact";
    return () => {
      for (const k of ["ground", "density"] as const) {
        if (before[k] === undefined) delete html.dataset[k];
        else html.dataset[k] = before[k];
      }
    };
  }, []);

  const clear = (): void => {
    setSaved(EMPTY_VISIT);
    setForm((n) => n + 1);
  };
  return (
    <IntakeView
      key={form}
      saved={saved}
      rooms={ROOMS}
      onNew={clear}
      onDelete={() => {
        clear();
        notify(t("intake.removed"));
      }}
      onClose={() => navigate(hrefFor.dashboard())}
      onNotice={(key, vars) => notify(t(key, vars))}
      onSave={async (visit) => {
        await new Promise((r) => setTimeout(r, 300));
        const stored = { ...visit, number: visit.number || `V-${String(next.current++).padStart(4, "0")}` };
        setSaved(stored);
        notify(t("intake.saved"));
        return stored;
      }}
    />
  );
}
