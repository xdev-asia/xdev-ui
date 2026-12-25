import { useEffect, useRef, type JSX, type ReactNode } from "react";
import { Badge, Button, Combobox, EmptyState, RecordHeader, StatusDot, type StatusTone } from "@xdev-asia/ui";
import { RuleError, run } from "../data/store";
import { sameName, type Data, type Status, type Ticket } from "../data/model";
import { useI18n } from "../i18n";
import { useNotify } from "./notify";

/** What the shell hands to every screen. All open tabs stay mounted, so each keeps its data, filters and scroll. */
export interface ScreenProps {
  /** This tab is the one in view: only it listens to shortcuts. */
  active: boolean;
  ticket: string;
  onClose: () => void;
  onDirty: (dirty: boolean) => void;
}

/** One colour per status, everywhere. The word is always beside it. */
const TONE: Record<Status, StatusTone> = { waiting: "neutral", working: "accent", toPay: "warn", done: "ok" };
export function StatusWord({ status }: { status: Status }): JSX.Element {
  const { t } = useI18n();
  return <StatusDot tone={TONE[status]} label={t(`status.${status}`)} />;
}

/** Keys shown in the ActionBar, such as "F9" or "Ctrl+S". They do nothing in a hidden tab or behind a dialog. */
export function useShortcuts(active: boolean, keys: Record<string, (() => void) | undefined>): void {
  const latest = useRef(keys);
  latest.current = keys;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.isComposing || e.altKey || e.shiftKey || document.querySelector('[aria-modal="true"]')) return;
      const handler = latest.current[(e.ctrlKey || e.metaKey ? "Ctrl+" : "") + (e.key.length === 1 ? e.key.toUpperCase() : e.key)];
      if (!handler) return;
      e.preventDefault();
      handler();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);
}

/** Runs a rule. When the ticket has moved on since it was drawn, nothing changes and the message says so. */
export function useRun(): (id: string, next: (data: Data) => Data, done?: string) => boolean {
  const notify = useNotify();
  const { t } = useI18n();
  return (id, next, done) => {
    try {
      run(next);
    } catch (e) {
      if (!(e instanceof RuleError)) throw e;
      notify(t("app.moved", { id }));
      return false;
    }
    if (done) notify(done);
    return true;
  };
}

/** Finds a ticket by number, customer or phone. A label scanner types the number and presses Enter. */
export function TicketFinder({ data, tickets, onPick }: { data: Data; tickets: Ticket[]; onPick: (id: string) => void }): JSX.Element {
  const { t, ui } = useI18n();
  return (
    <Combobox
      label={t("ticket.find")}
      hideLabel
      placeholder={t("ticket.findPlaceholder")}
      labels={ui.combobox}
      value={null}
      onChange={(id) => id && onPick(id)}
      columns={[
        { key: "label", header: t("ticket.code"), mono: true, width: "9ch" },
        { key: "customer", header: t("ticket.customer"), width: "minmax(16ch, 1fr)" },
        { key: "phone", header: t("ticket.phone") },
        { key: "status", header: t("ticket.status") },
      ]}
      options={tickets.map((x) => ({ value: x.id, label: x.id, cells: { customer: data.customers[x.customer]!.name, phone: data.customers[x.customer]!.phone, status: t(`status.${x.status}`) } }))}
    />
  );
}

/** The same header on every screen about one ticket, so "whose is this?" has one answer in one place. */
export function TicketHeader({ data, ticket, finder }: { data: Data; ticket: Ticket; finder?: ReactNode }): JSX.Element {
  const { t, text } = useI18n();
  const c = data.customers[ticket.customer]!;
  const twins = sameName(data.customers, c.id);
  return (
    <RecordHeader
      finder={finder}
      name={c.name}
      code={c.id}
      facts={[
        { term: t("ticket.born"), value: String(c.birthYear) },
        { term: t("ticket.phone"), value: c.phone },
        ...(c.company ? [{ term: t("ticket.company"), value: c.company }] : []),
        { term: t("ticket.code"), value: ticket.id },
        { term: t("ticket.device"), value: text(ticket.device) },
      ]}
      alerts={
        <>
          <StatusWord status={ticket.status} />
          {ticket.urgent ? <Badge tone="danger">{t("ticket.urgent")}</Badge> : null}
          {c.creditHold ? <Badge tone="danger">{t("ticket.creditHold")}</Badge> : null}
          {twins.length ? <Badge tone="warn">{t("ticket.sameNameAs", { codes: twins.map((x) => x.id).join(", ") })}</Badge> : null}
        </>
      }
    />
  );
}

/** A record screen with no record: one message and the way in, never an empty grey form. */
export function NoTicket({ id, hint, finder }: { id: string; hint: string; finder: ReactNode }): JSX.Element {
  const { t } = useI18n();
  return (
    <section className="desk-none">
      <EmptyState size="center" headingLevel={2} icon="search" title={id ? t("ticket.missing", { id }) : t("ticket.empty")} hint={hint} actions={<div className="desk-none-finder">{finder}</div>} />
    </section>
  );
}

export function NotFound(): JSX.Element {
  const { t } = useI18n();
  return (
    <section className="desk-none">
      <EmptyState size="center" headingLevel={1} icon="search" title={t("app.notFound")} hint={t("app.notFoundHint")} actions={<Button href="#/worklist">{t("app.toWorklist")}</Button>} />
    </section>
  );
}
