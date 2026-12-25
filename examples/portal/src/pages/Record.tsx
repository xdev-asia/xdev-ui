import { useEffect, useRef, useState, type JSX } from "react";
import { ActionBar, Banner, Button, Card, Combobox, DataTable, DatePicker, DescriptionList, EmptyState, FormSection, IconButton, NumberField, RadioGroup, Switch, Tabs, Textarea } from "@xdev-asia/ui";
import { OUTCOMES, addLine, complete, saveRecord, start, totals, type Line, type Outcome, type RecordPatch, type Ticket } from "../data/model";
import { useData } from "../data/store";
import { useI18n, type MessageKey } from "../i18n";
import { navigate, pathTo } from "../router";
import { NoTicket, StatusWord, TicketFinder, TicketHeader, useRun, useShortcuts, type ScreenProps } from "../shell/desk";
import { focusFirstInvalid } from "../shell/focus";
import { useNotify } from "../shell/notify";

const patchOf = (x: Ticket): RecordPatch => ({ problem: x.problem, findings: x.findings, outcome: x.outcome, due: x.due, urgent: x.urgent, lines: x.lines });

/** Pure: what still stops the repair from being completed. */
export function missing(p: RecordPatch, text: (v: RecordPatch["problem"]) => string): Partial<Record<"problem" | "findings" | "outcome" | "lines", MessageKey>> {
  return {
    ...(text(p.problem).trim() ? {} : { problem: "record.needProblem" as const }),
    ...(text(p.findings).trim() ? {} : { findings: "record.needFindings" as const }),
    ...(p.outcome ? {} : { outcome: "record.needOutcome" as const }),
    ...(p.lines.length ? {} : { lines: "record.needParts" as const }),
  };
}

export function RecordScreen({ active, ticket: id, onClose, onDirty }: ScreenProps): JSX.Element {
  const { t, ui, text, num, date, locale } = useI18n();
  const data = useData();
  const act = useRun();
  const notify = useNotify();
  const root = useRef<HTMLDivElement>(null);
  const saved = data.tickets.find((x) => x.id === id);
  // null: nothing typed yet, so the screen follows the store.
  const [draft, setDraft] = useState<RecordPatch | null>(null);
  const [tried, setTried] = useState(false);
  const [view, setView] = useState("work");
  const [wrong, setWrong] = useState<Record<string, boolean>>({});
  const [removed, setRemoved] = useState<{ line: Line; at: number } | null>(null);
  const editable = saved?.status === "waiting" || saved?.status === "working";
  const dirty = Boolean(saved && editable && draft && JSON.stringify(draft) !== JSON.stringify(patchOf(saved)));
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const focusFinder = (): void => root.current?.querySelector<HTMLInputElement>('input[role="combobox"]')?.focus();
  const p = saved ? ((editable && draft) || patchOf(saved)) : null;
  const set = (patch: Partial<RecordPatch>): void => {
    if (p) setDraft({ ...p, ...patch });
  };
  const errors = p && tried ? missing(p, text) : {};
  const numbersWrong = Object.values(wrong).some(Boolean);

  const save = (): void => {
    if (!saved || !p || !dirty) return;
    if (numbersWrong) return focusFirstInvalid(root.current);
    if (act(saved.id, (d) => saveRecord(d, saved.id, p), t("record.saved", { id: saved.id }))) setDraft(null);
  };
  const finish = (): void => {
    if (!saved || !p) return;
    const left = Object.keys(missing(p, text)).length;
    if (left || numbersWrong) {
      setTried(true);
      setView("work");
      if (left) notify(t("record.fix", { n: left }));
      return focusFirstInvalid(root.current);
    }
    if (act(saved.id, (d) => complete(d, saved.id, p), t("record.completed", { id: saved.id }))) setDraft(null);
  };
  useShortcuts(active, { F9: focusFinder, "Ctrl+S": save });

  const finder = <TicketFinder data={data} tickets={data.tickets} onPick={(x) => navigate(pathTo("record", x))} />;
  const close = { label: t("app.close"), icon: "close", onSelect: onClose } as const;
  const find = { label: t("app.find"), icon: "search", chord: "F9", onSelect: focusFinder } as const;
  const bar = { flush: true, label: t("app.actions", { screen: t("screens.record") }), labels: ui.actionBar } as const;
  if (!saved || !p)
    return (
      <div ref={root} className="desk-page">
        <h1 className="x-sr-only">{t("screens.record")}</h1>
        <ActionBar {...bar} record={{ close, search: find }} />
        <NoTicket id={id} hint={t("ticket.emptyRecord")} finder={finder} />
      </div>
    );

  const primary = {
    waiting: { label: t("record.start"), icon: "wrench", onSelect: () => act(saved.id, (d) => start(d, saved.id), t("worklist.started", { id: saved.id })) },
    working: { label: t("record.complete"), icon: "check", onSelect: finish },
    toPay: { label: t("record.pay"), icon: "arrow-right", onSelect: () => navigate(pathTo("billing", saved.id)) },
    done: undefined,
  } as const;
  const past = data.tickets.filter((x) => x.customer === saved.customer && x.id !== saved.id);
  const parts = Object.values(data.parts);
  const sum = totals({ lines: p.lines, discount: 0 }, data.parts).subtotal;

  return (
    <div ref={root} className="desk-page">
      <h1 className="x-sr-only">{t("screens.record")}</h1>
      <ActionBar
        {...bar}
        commands={[{ id: "print", label: t("record.print"), icon: "file-text", onSelect: () => notify(t("app.printed")) }]}
        record={{
          close,
          search: find,
          decisions: editable ? [{ id: "save", label: t("record.save"), icon: "save", chord: "Ctrl+S", disabled: !dirty, disabledReason: t("record.noChanges"), onSelect: save }] : undefined,
          primary: primary[saved.status],
        }}
      />
      <TicketHeader data={data} ticket={saved} finder={finder} />
      {editable ? null : <Banner tone="info" title={saved.payment ? t("record.paid", { time: date(saved.payment.at, true), number: saved.payment.number }) : t("record.readOnly")}>{saved.payment ? null : t("record.readOnlyHint")}</Banner>}
      <Tabs
        size="sm"
        label={t("record.views")}
        idPrefix={`view-${saved.id}`}
        value={view}
        onChange={setView}
        items={[{ id: "work", label: t("record.work") }, { id: "history", label: t("record.history"), badge: past.length || undefined }]}
      />
      {view === "history" ? (
        <Card className="desk-fill" flush headingLevel={2} title={t("record.history")}>
          <DataTable
            caption={t("record.history")}
            labels={ui.dataTable}
            bare
            stack
            maxHeight="fill"
            rows={past}
            rowKey={(x) => x.id}
            columns={[
              { key: "id", header: t("ticket.code"), mono: true, cell: (x) => <a href={`#${pathTo("record", x.id)}`}>{x.id}</a> },
              { key: "device", header: t("ticket.device"), cell: (x) => text(x.device) },
              { key: "problem", header: t("ticket.problem"), cell: (x) => text(x.problem) },
              { key: "received", header: t("ticket.received"), align: "end", cell: (x) => <span className="desk-num">{date(x.received, true)}</span> },
              { key: "status", header: t("ticket.status"), cell: (x) => <StatusWord status={x.status} /> },
            ]}
            empty={<EmptyState title={t("record.noHistory")} hint={t("record.noHistoryHint")} />}
          />
        </Card>
      ) : (
        <div className="desk-record">
          <Card headingLevel={2} title={t("record.facts")}>
            <DescriptionList
              items={[
                { term: t("ticket.serial"), value: saved.serial, mono: true },
                { term: t("ticket.received"), value: date(saved.received, true) },
                { term: t("ticket.department"), value: t(`departments.${saved.department}`) },
                { term: t("ticket.owner"), value: saved.owner || t("app.none") },
              ]}
            />
          </Card>
          <div className="desk-stack desk-record-main">
            <FormSection title={t("record.work")} columns={2}>
              <Textarea label={t("ticket.problem")} name="problem" rows={2} required={editable} readOnly={!editable} resize={editable ? "vertical" : "none"} value={text(p.problem)} onChange={(e) => set({ problem: e.target.value })} error={errors.problem ? t(errors.problem) : undefined} />
              <Textarea label={t("record.findings")} name="findings" rows={2} required={editable} readOnly={!editable} resize={editable ? "vertical" : "none"} value={text(p.findings)} onChange={(e) => set({ findings: e.target.value })} error={errors.findings ? t(errors.findings) : undefined} />
            </FormSection>
            <Card
              className="desk-fill"
              flush
              headingLevel={2}
              title={t("record.parts")}
              actions={<span className="desk-total">{t("record.total")} <strong>{num(sum)}</strong></span>}
            >
              {editable ? (
                <div className="desk-add">
                  <Combobox
                    label={t("record.addPart")}
                    hideLabel
                    placeholder={`${t("record.addPart")}: ${t("record.addPartPlaceholder").toLowerCase()}`}
                    labels={ui.combobox}
                    value={null}
                    error={errors.lines ? t(errors.lines) : undefined}
                    onChange={(part) => {
                      if (part) set({ lines: addLine(p.lines, part) });
                    }}
                    columns={[
                      { key: "code", header: t("record.partCode"), mono: true },
                      { key: "label", header: t("record.part") },
                      { key: "unit", header: t("record.unit") },
                      { key: "price", header: t("record.price"), align: "end" },
                      { key: "stock", header: t("record.stock"), align: "end" },
                    ]}
                    options={parts.map((x) => ({ value: x.id, label: text(x.name), disabled: x.stock === 0, cells: { code: x.code, unit: t(`units.${x.unit}`), price: num(x.price), stock: x.stock === null ? "" : num(x.stock) } }))}
                  />
                  {removed ? (
                    <span className="desk-undo" role="status">
                      {t("record.removed", { name: text(data.parts[removed.line.part]!.name) })}
                      <Button
                        size="sm"
                        variant="ghost"
                        icon="undo"
                        onClick={() => {
                          const lines = p.lines.filter((l) => l.part !== removed.line.part);
                          lines.splice(removed.at, 0, removed.line);
                          set({ lines });
                          setRemoved(null);
                        }}
                      >
                        {t("record.undo")}
                      </Button>
                    </span>
                  ) : null}
                </div>
              ) : null}
              <DataTable
                caption={t("record.parts")}
                labels={ui.dataTable}
                bare
                maxHeight="fill"
                rows={p.lines}
                rowKey={(l) => l.part}
                columns={[
                  { key: "code", header: t("record.partCode"), mono: true, hideNarrow: true, cell: (l) => data.parts[l.part]!.code },
                  { key: "name", header: t("record.part"), cell: (l) => text(data.parts[l.part]!.name) },
                  { key: "price", header: t("record.price"), align: "end", hideNarrow: true, cell: (l) => num(data.parts[l.part]!.price) },
                  {
                    key: "quantity",
                    header: t("record.quantity"),
                    align: "end",
                    width: "min",
                    cell: (l) =>
                      editable ? (
                        <NumberField
                          className="desk-quantity"
                          label={`${t("record.quantity")}, ${text(data.parts[l.part]!.name)}`}
                          hideLabel
                          locale={locale}
                          labels={ui.numberField}
                          min={1}
                          max={data.parts[l.part]!.stock ?? 99}
                          value={l.quantity}
                          onChange={(n, problem) => {
                            setWrong({ ...wrong, [l.part]: problem !== null || n === null });
                            if (n !== null) set({ lines: p.lines.map((x) => (x.part === l.part ? { ...x, quantity: n } : x)) });
                          }}
                        />
                      ) : (
                        num(l.quantity)
                      ),
                  },
                  { key: "amount", header: t("record.amount"), align: "end", cell: (l) => num(data.parts[l.part]!.price * l.quantity) },
                  ...(editable
                    ? [
                        {
                          key: "remove",
                          header: <span className="x-sr-only">{t("record.remove", { name: "" })}</span>,
                          width: "min" as const,
                          cell: (l: Line) => (
                            <IconButton
                              size="sm"
                              icon="trash"
                              label={t("record.remove", { name: text(data.parts[l.part]!.name) })}
                              onClick={() => {
                                setRemoved({ line: l, at: p.lines.indexOf(l) });
                                setWrong({ ...wrong, [l.part]: false });
                                set({ lines: p.lines.filter((x) => x.part !== l.part) });
                              }}
                            />
                          ),
                        },
                      ]
                    : []),
                ]}
                empty={<EmptyState title={t("record.noParts")} hint={t("record.noPartsHint")} />}
              />
            </Card>
          </div>
          {editable ? (
          <FormSection title={t("record.decision")}>
            <div className="desk-choice" aria-invalid={errors.outcome ? true : undefined} tabIndex={errors.outcome ? -1 : undefined}>
              <RadioGroup name={`outcome-${saved.id}`} label={t("record.outcome")} required orientation="vertical" value={p.outcome} onChange={(v) => set({ outcome: v as Outcome })} options={OUTCOMES.map((o) => ({ value: o, label: t(`outcomes.${o}`) }))} />
              {errors.outcome ? <p className="desk-error">{t(errors.outcome)}</p> : null}
            </div>
            <DatePicker label={t("ticket.due")} name="due" locale={locale} labels={ui.datePicker} value={p.due} onChange={(v) => v && set({ due: v })} />
            <Switch label={t("ticket.urgent")} name="urgent" checked={p.urgent} onChange={(e) => set({ urgent: e.target.checked })} />
          </FormSection>
          ) : (
            // Facts to read are text, not greyed-out controls.
            <Card headingLevel={2} title={t("record.decision")}>
              <DescriptionList items={[{ term: t("record.outcome"), value: p.outcome ? t(`outcomes.${p.outcome}`) : t("app.none") }, { term: t("ticket.due"), value: date(p.due) }]} />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
