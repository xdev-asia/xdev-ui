import { useState, type JSX } from "react";
import { ActionBar, Card, ConfirmDialog, DataTable, DescriptionList, EmptyState, FormDialog, ListRow, StatusDot, Textarea } from "@xdev-asia/ui";
import { approve, nextPending, reject, totals, undoApproval, type Ticket } from "../data/model";
import { useData } from "../data/store";
import { useI18n } from "../i18n";
import { navigate, pathTo } from "../router";
import { TicketHeader, useRun, type ScreenProps } from "../shell/desk";

const TONE = { pending: "warn", approved: "ok", rejected: "danger" } as const;

export function Approvals({ onClose }: Pick<ScreenProps, "onClose">): JSX.Element {
  const { t, ui, text, num, date } = useI18n();
  const data = useData();
  const act = useRun();
  // Longest waiting first.
  const asked = data.tickets.filter((x) => x.approval).sort((a, b) => a.approval!.askedAt.localeCompare(b.approval!.askedAt));
  const pending = asked.filter((x) => x.approval!.state === "pending");
  const decided = asked.filter((x) => x.approval!.state !== "pending");
  const [picked, setPicked] = useState("");
  const [dialog, setDialog] = useState<"reject" | "undo" | null>(null);
  const [why, setWhy] = useState("");
  const [tried, setTried] = useState(false);
  const x = asked.find((y) => y.id === picked) ?? pending[0] ?? null;
  const state = x?.approval!.state;
  const name = x ? data.customers[x.customer]!.name : "";

  /** The decision makes room for the next request, and the message names the one just finished. */
  const decide = (done: Ticket, next: Parameters<typeof act>[1], message: string): void => {
    const following = nextPending(asked, done.id);
    if (act(done.id, next, message)) setPicked(following);
    setDialog(null);
  };
  const row = (y: Ticket): JSX.Element => (
    <ListRow
      as="li"
      key={y.id}
      selected={x?.id === y.id}
      onClick={() => setPicked(y.id)}
      title={<span className="desk-wrap">{data.customers[y.customer]!.name}</span>}
      meta={`${y.id} · ${date(y.approval!.askedAt, true)}`}
      trailing={y.approval!.state === "pending" ? t("approvals.percent", { percent: y.discount }) : <StatusDot tone={TONE[y.approval!.state]} label={t(`approvals.${y.approval!.state}`)} />}
    />
  );
  const sums = x ? totals(x, data.parts) : null;

  return (
    <div className="desk-page">
      <h1 className="x-sr-only">{t("screens.approvals")}</h1>
      <ActionBar
        flush
        label={t("app.actions", { screen: t("screens.approvals") })}
        labels={ui.actionBar}
        commands={[{ id: "record", label: t("approvals.record"), icon: "folder", disabled: !x, disabledReason: t("approvals.needPending"), onSelect: () => x && navigate(pathTo("record", x.id)) }]}
        record={{
          close: { label: t("app.close"), icon: "close", onSelect: onClose },
          decisions: [
            { id: "reject", label: t("approvals.reject"), icon: "close", disabled: state !== "pending", disabledReason: t("approvals.needPending"), onSelect: () => { setWhy(""); setTried(false); setDialog("reject"); } },
            { id: "undo", label: t("approvals.undo"), icon: "undo", disabled: state !== "approved" || Boolean(x?.payment), disabledReason: x?.payment ? t("approvals.afterPaid") : t("approvals.needApproved"), onSelect: () => setDialog("undo") },
          ],
          primary: { label: t("approvals.approve"), icon: "check", disabled: state !== "pending", disabledReason: t("approvals.needPending"), onSelect: () => x && decide(x, (d) => approve(d, x.id), t("approvals.done", { id: x.id })) },
        }}
      />
      <div className="desk-review">
        <Card className="desk-fill desk-requests" flush headingLevel={2} title={`${t("approvals.waiting")} (${num(pending.length)})`}>
          <div className="desk-scroll">
            {pending.length ? <ul className="desk-list">{pending.map(row)}</ul> : <p className="desk-muted desk-pad">{t("approvals.empty")}</p>}
            {decided.length ? (
              <>
                <h3 className="desk-subhead">{t("approvals.decided")}</h3>
                <ul className="desk-list">{decided.map(row)}</ul>
              </>
            ) : null}
          </div>
        </Card>
        {x && sums ? (
          <div className="desk-stack desk-detail">
            <TicketHeader data={data} ticket={x} />
            <Card headingLevel={2} title={t("approvals.request")} actions={<StatusDot tone={TONE[x.approval!.state]} label={t(`approvals.${x.approval!.state}`)} />}>
              <DescriptionList
                layout="columns"
                items={[
                  { term: t("billing.why"), value: x.approval!.why },
                  { term: t("approvals.askedBy"), value: `${x.approval!.askedBy}, ${date(x.approval!.askedAt, true)}` },
                  { term: t("billing.subtotal"), value: num(sums.subtotal) },
                  { term: t("billing.discount"), value: `${num(x.discount)}% (${num(sums.discount)})` },
                  { term: t("billing.toPay"), value: <strong className="desk-num">{num(sums.toPay)}</strong> },
                  ...(x.approval!.decidedBy ? [{ term: t("approvals.decidedBy"), value: `${x.approval!.decidedBy}, ${date(x.approval!.decidedAt!, true)}` }] : []),
                  ...(x.approval!.answer ? [{ term: t("approvals.answer"), value: x.approval!.answer }] : []),
                ]}
              />
            </Card>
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
                  { key: "price", header: t("record.price"), align: "end", hideNarrow: true, cell: (l) => num(data.parts[l.part]!.price) },
                  { key: "quantity", header: t("record.quantity"), align: "end", cell: (l) => num(l.quantity) },
                  { key: "amount", header: t("record.amount"), align: "end", cell: (l) => num(data.parts[l.part]!.price * l.quantity) },
                ]}
                empty={<EmptyState title={t("record.noParts")} />}
              />
            </Card>
          </div>
        ) : (
          <section className="desk-none">
            <EmptyState size="center" headingLevel={2} icon="check-circle" title={t("approvals.empty")} hint={t("approvals.emptyHint")} />
          </section>
        )}
      </div>
      <ConfirmDialog
        open={dialog === "undo" && x !== null}
        confirmIcon="undo"
        title={t("approvals.undoTitle", { name })}
        message={t("approvals.undoBody", { id: x?.id ?? "" })}
        confirmLabel={t("approvals.undo")}
        labels={{ cancel: t("approvals.undoCancel") }}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (!x) return;
          act(x.id, (d) => undoApproval(d, x.id), t("approvals.undone", { id: x.id }));
          setPicked(x.id);
          setDialog(null);
        }}
      />
      {dialog === "reject" && x ? (
        <FormDialog
          title={t("approvals.rejectTitle", { percent: x.discount, name })}
          description={t("approvals.rejectBody", { id: x.id })}
          submitLabel={t("approvals.reject")}
          labels={ui.formDialog}
          busy={false}
          onCancel={() => setDialog(null)}
          onSubmit={(e) => {
            e.preventDefault();
            if (!why.trim()) {
              setTried(true);
              return e.currentTarget.querySelector("textarea")?.focus();
            }
            decide(x, (d) => reject(d, x.id, why), t("approvals.turned", { id: x.id }));
          }}
        >
          <Textarea label={t("billing.why")} name="answer" required rows={3} value={why} onChange={(e) => setWhy(e.target.value)} error={tried && !why.trim() ? t("billing.whyNeeded") : undefined} />
        </FormDialog>
      ) : null}
    </div>
  );
}
