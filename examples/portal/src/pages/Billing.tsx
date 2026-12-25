import { useRef, useState, type JSX } from "react";
import { ActionBar, Banner, Button, Card, ConfirmDialog, DataTable, EmptyState, Field, FormDialog, FormSection, NumberField, RadioGroup, Textarea } from "@xdev-asia/ui";
import { FREE_DISCOUNT, MAX_DISCOUNT, METHODS, askApproval, collect, payBlock, setDiscount, totals, type Method } from "../data/model";
import { useData } from "../data/store";
import { useI18n } from "../i18n";
import { navigate, pathTo } from "../router";
import { NoTicket, TicketFinder, TicketHeader, useRun, useShortcuts, type ScreenProps } from "../shell/desk";
import { useNotify } from "../shell/notify";

export function BillingScreen({ active, ticket: id, onClose }: ScreenProps): JSX.Element {
  const { t, ui, text, num, date, locale } = useI18n();
  const data = useData();
  const act = useRun();
  const notify = useNotify();
  const root = useRef<HTMLDivElement>(null);
  const [method, setMethod] = useState<Method>("card");
  const [discountWrong, setDiscountWrong] = useState(false);
  const [dialog, setDialog] = useState<"collect" | "ask" | null>(null);
  const [why, setWhy] = useState("");
  const [tried, setTried] = useState(false);
  const x = data.tickets.find((y) => y.id === id);

  const focusFinder = (): void => root.current?.querySelector<HTMLInputElement>('input[role="combobox"]')?.focus();
  useShortcuts(active, { F9: focusFinder });
  const finder = <TicketFinder data={data} tickets={data.tickets.filter((y) => y.status === "toPay" || y.status === "done")} onPick={(y) => navigate(pathTo("billing", y))} />;
  const close = { label: t("app.close"), icon: "close", onSelect: onClose } as const;
  const find = { label: t("app.find"), icon: "search", chord: "F9", onSelect: focusFinder } as const;
  const bar = { flush: true, label: t("app.actions", { screen: t("screens.billing") }), labels: ui.actionBar } as const;
  if (!x)
    return (
      <div ref={root} className="desk-page">
        <h1 className="x-sr-only">{t("screens.billing")}</h1>
        <ActionBar {...bar} record={{ close, search: find }} />
        <NoTicket id={id} hint={t("ticket.emptyBilling")} finder={finder} />
      </div>
    );

  const sums = totals(x, data.parts);
  const block = discountWrong ? "askApproval" : payBlock(x);
  const a = x.approval;
  const name = data.customers[x.customer]!.name;
  // A percentage that was sent or approved is fixed; a rejected one is back at none and can be tried again.
  const locked = Boolean(x.payment) || a?.state === "pending" || a?.state === "approved" || x.status !== "toPay";

  return (
    <div ref={root} className="desk-page">
      <h1 className="x-sr-only">{t("screens.billing")}</h1>
      <ActionBar
        {...bar}
        commands={[
          { id: "ask", label: t("billing.ask"), icon: "send", disabled: payBlock(x) !== "askApproval" || discountWrong, disabledReason: a?.state === "pending" ? t("billing.pending") : t("billing.askOff", { free: FREE_DISCOUNT }), onSelect: () => { setWhy(""); setTried(false); setDialog("ask"); } },
          { id: "receipt", label: t("billing.receipt"), icon: "file-text", disabled: !x.payment, disabledReason: t("billing.needPaid"), onSelect: () => notify(t("app.printed")) },
          { id: "record", label: t("billing.record"), icon: "folder", onSelect: () => navigate(pathTo("record", x.id)) },
        ]}
        record={{ close, search: find, primary: { label: t("billing.collect"), icon: "check", disabled: block !== null, disabledReason: block ? t(`billing.${block}`) : undefined, onSelect: () => setDialog("collect") } }}
      />
      <TicketHeader data={data} ticket={x} finder={finder} />
      {x.payment ? (
        <Banner tone="ok" title={t("billing.paidTitle", { amount: num(x.payment.amount), number: x.payment.number })} />
      ) : a?.state === "pending" ? (
        <Banner tone="warn" title={t("billing.pendingTitle", { percent: x.discount })} action={<Button variant="secondary" href={`#${pathTo("approvals")}`}>{t("billing.openApproval")}</Button>}>
          {t("billing.pendingHint", { time: date(a.askedAt, true) })}
        </Banner>
      ) : a?.state === "approved" ? (
        <Banner tone="ok" title={t("billing.approvedTitle", { percent: x.discount, name: a.decidedBy ?? "" })} />
      ) : a?.state === "rejected" ? (
        <Banner tone="danger" title={t("billing.rejectedTitle", { name: a.decidedBy ?? "" })}>{a.answer}</Banner>
      ) : null}
      <div className="desk-billing">
        <FormSection title={t("billing.document")} labelSide="start">
          <Field label={t("ticket.code")} name="code" readOnly value={x.id} />
          <Field label={t("ticket.company")} name="company" readOnly value={data.customers[x.customer]!.company ?? t("app.none")} />
          <Field label={t("record.outcome")} name="outcome" readOnly value={x.outcome ? t(`outcomes.${x.outcome}`) : t("app.none")} />
        </FormSection>
        <FormSection title={t("billing.payment")} labelSide="start">
          <NumberField
            label={t("billing.discount")}
            name="discount"
            unit="%"
            locale={locale}
            labels={ui.numberField}
            min={0}
            max={MAX_DISCOUNT}
            readOnly={locked}
            hint={locked ? (a && !x.payment ? t("billing.discountLocked") : undefined) : t("billing.discountHint", { free: FREE_DISCOUNT })}
            value={x.discount}
            onChange={(n, problem) => {
              setDiscountWrong(problem !== null || n === null);
              if (n !== null) act(x.id, (d) => setDiscount(d, x.id, n));
            }}
          />
          {x.payment ? (
            <Field label={t("billing.method")} name="method" readOnly value={t(`methods.${x.payment.method}`)} />
          ) : (
            <RadioGroup name={`method-${x.id}`} label={t("billing.method")} orientation="vertical" disabled={x.status !== "toPay"} value={method} onChange={(v) => setMethod(v as Method)} options={METHODS.map((m) => ({ value: m, label: t(`methods.${m}`) }))} />
          )}
        </FormSection>
        <section className="desk-panel desk-sums" aria-label={t("billing.toPay")}>
          <dl>
            <div><dt>{t("billing.subtotal")}</dt><dd>{num(sums.subtotal)}</dd></div>
            <div><dt>{t("billing.discount")} {num(x.discount)}%</dt><dd>{sums.discount ? `−${num(sums.discount)}` : num(0)}</dd></div>
            <div className="desk-sums-total"><dt>{t("billing.toPay")}</dt><dd aria-live="polite">{num(sums.toPay)}</dd></div>
          </dl>
        </section>
      </div>
      <Card className="desk-fill" flush headingLevel={2} title={t("billing.lines")}>
        <DataTable
          caption={t("billing.lines")}
          labels={ui.dataTable}
          bare
          maxHeight="fill"
          rows={x.lines}
          rowKey={(l) => l.part}
          columns={[
            { key: "code", header: t("record.partCode"), mono: true, hideNarrow: true, cell: (l) => data.parts[l.part]!.code },
            { key: "name", header: t("record.part"), cell: (l) => text(data.parts[l.part]!.name) },
            { key: "unit", header: t("record.unit"), hideNarrow: true, cell: (l) => t(`units.${data.parts[l.part]!.unit}`) },
            { key: "price", header: t("record.price"), align: "end", hideNarrow: true, cell: (l) => num(data.parts[l.part]!.price) },
            { key: "quantity", header: t("record.quantity"), align: "end", cell: (l) => num(l.quantity) },
            { key: "amount", header: t("record.amount"), align: "end", cell: (l) => num(data.parts[l.part]!.price * l.quantity) },
          ]}
          empty={<EmptyState title={t("record.noParts")} hint={t("billing.status")} />}
        />
      </Card>
      <ConfirmDialog
        open={dialog === "collect"}
        tone="default"
        title={t("billing.collectTitle", { amount: num(sums.toPay), name })}
        message={t("billing.collectBody", { id: x.id, method: t(`methods.${method}`) })}
        confirmLabel={t("billing.collect")}
        labels={{ cancel: t("billing.collectCancel") }}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (act(x.id, (d) => {
            const next = collect(d, x.id, method);
            notify(t("billing.collected", { id: x.id, number: next.tickets.find((y) => y.id === x.id)!.payment!.number }));
            return next;
          })) setDialog(null);
        }}
      />
      {dialog === "ask" ? (
        <FormDialog
          title={t("billing.askTitle", { percent: x.discount, name })}
          description={t("billing.askBody", { id: x.id, from: num(sums.subtotal), to: num(sums.toPay) })}
          submitLabel={t("billing.ask")}
          labels={ui.formDialog}
          busy={false}
          onCancel={() => setDialog(null)}
          onSubmit={(e) => {
            e.preventDefault();
            if (!why.trim()) {
              setTried(true);
              return e.currentTarget.querySelector("textarea")?.focus();
            }
            if (act(x.id, (d) => askApproval(d, x.id, why), t("billing.asked", { id: x.id }))) setDialog(null);
          }}
        >
          <Textarea label={t("billing.why")} name="why" required rows={3} value={why} onChange={(e) => setWhy(e.target.value)} error={tried && !why.trim() ? t("billing.whyNeeded") : undefined} />
        </FormDialog>
      ) : null}
    </div>
  );
}
