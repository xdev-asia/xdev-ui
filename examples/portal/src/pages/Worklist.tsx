import { useDeferredValue, useMemo, useRef, useState, type JSX } from "react";
import { ActionBar, Badge, Button, Card, ColumnMenu, DataTable, EmptyState, FilterChip, IconButton, Pagination, SearchInput, Select, filterTableRows, foldText, paginateRows, sortTableRows, type DataTableColumn, type TableSort } from "@xdev-asia/ui";
import { DEPARTMENTS, NOW, STATUSES, minutesWaiting, sameName, start, transfer, type Data, type Department, type Status, type Ticket } from "../data/model";
import { useData } from "../data/store";
import { useI18n } from "../i18n";
import { navigate, pathTo } from "../router";
import { StatusWord, useRun, useShortcuts, type ScreenProps } from "../shell/desk";
import { useNotify } from "../shell/notify";

export interface Scope {
  q: string;
  department: Department | "";
}

/** Pure: one box searches the number, the name and the phone, without marks or spaces in the phone. */
export function inScope(data: Data, scope: Scope): Ticket[] {
  const q = foldText(scope.q.trim());
  const digits = q.replace(/\s/g, "");
  return data.tickets.filter((x) => {
    if (scope.department && x.department !== scope.department) return false;
    const c = data.customers[x.customer]!;
    return !q || foldText(`${x.id} ${c.name} ${c.id}`).includes(q) || (/^\d+$/.test(digits) && c.phone.replace(/\s/g, "").includes(digits));
  });
}

const KEY = "acme-desk-columns";
interface Columns {
  hidden: string[];
  widths: Record<string, number>;
}
const NO_COLUMNS: Columns = { hidden: [], widths: {} };
function readColumns(): Columns {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "") as Columns;
    return Array.isArray(v.hidden) && typeof v.widths === "object" ? v : NO_COLUMNS;
  } catch {
    return NO_COLUMNS; // nothing stored, private mode, or the server
  }
}

export function Worklist({ active }: Pick<ScreenProps, "active">): JSX.Element {
  const { t, ui, text, num, date } = useI18n();
  const data = useData();
  const act = useRun();
  const notify = useNotify();
  const search = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<Scope>({ q: "", department: "" });
  const [scope, setScope] = useState(typed);
  const [status, setStatus] = useState<Status | "">("waiting");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<TableSort | null>({ key: "waited", dir: "desc" });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [current, setCurrent] = useState<string | null>(null);
  const [cols, setCols] = useState<Columns>(readColumns);
  const keepColumns = (next: Columns): void => {
    setCols(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode: the choice lasts for this visit */
    }
  };

  const value = (x: Ticket, key: string): string | number => {
    const c = data.customers[x.customer]!;
    switch (key) {
      case "customer": return c.name;
      case "code": return c.id;
      case "phone": return c.phone;
      case "device": return text(x.device);
      case "department": return x.department;
      case "owner": return x.owner;
      case "due": return x.due;
      case "waited": return minutesWaiting(x);
      default: return x.id;
    }
  };
  const columns: DataTableColumn<Ticket>[] = [
    { key: "id", header: t("ticket.code"), mono: true, sticky: "start", sortable: true, filter: "text", resizable: true, cell: (x) => <button type="button" className="desk-pick" aria-pressed={current === x.id} onClick={() => setCurrent(x.id)}>{x.id}</button> },
    {
      key: "customer",
      header: t("ticket.customer"),
      sortable: true,
      filter: "text",
      resizable: true,
      cell: (x) => (
        <span className="desk-name">
          <a href={`#${pathTo("record", x.id)}`}>{data.customers[x.customer]!.name}</a>
          {x.urgent ? <Badge tone="danger">{t("ticket.urgent")}</Badge> : null}
          {sameName(data.customers, x.customer).length ? <Badge tone="warn">{t("ticket.sameName")}</Badge> : null}
        </span>
      ),
    },
    { key: "phone", header: t("ticket.phone"), filter: "text", resizable: true, cell: (x) => <span className="desk-num">{data.customers[x.customer]!.phone}</span> },
    { key: "device", header: t("ticket.device"), filter: "text", resizable: true, cell: (x) => text(x.device) },
    { key: "department", header: t("ticket.department"), filter: DEPARTMENTS.map((d) => ({ value: d, label: t(`departments.${d}`) })), resizable: true, cell: (x) => t(`departments.${x.department}`) },
    { key: "waited", header: t("worklist.waited"), align: "end", sortable: true, cell: (x) => num(minutesWaiting(x)) },
    { key: "due", header: t("ticket.due"), align: "end", sortable: true, cell: (x) => <span className="desk-num">{date(x.due)}</span> },
    { key: "owner", header: t("ticket.owner"), filter: "text", resizable: true, cell: (x) => x.owner || t("app.none") },
    { key: "status", header: t("ticket.status"), cell: (x) => <StatusWord status={x.status} /> },
  ];

  const found = useMemo(() => inScope(data, scope), [data, scope]);
  const slowFilters = useDeferredValue(filters);
  const listed = sortTableRows(filterTableRows(status ? found.filter((x) => x.status === status) : found, columns, slowFilters, value), sort, value);
  const rows = paginateRows(listed, page, size);
  // The commands act on the marked row only while it is in the list: never on something out of sight.
  const row = rows.find((x) => x.id === current) ?? null;
  const filtersOn = Object.keys(filters).length;

  const apply = (next: Scope): void => {
    setScope(next);
    setPage(1);
  };
  const reset = (): void => {
    const none: Scope = { q: "", department: "" };
    setTyped(none);
    apply(none);
    setFilters({});
  };
  const focusSearch = (): void => search.current?.querySelector("input")?.focus();
  useShortcuts(active, { F9: focusSearch });

  const pick = t("worklist.pick");
  const movable = row && (row.status === "waiting" || row.status === "working");
  return (
    <div className="desk-page">
      <h1 className="x-sr-only">{t("screens.worklist")}</h1>
      <ActionBar
        flush
        label={t("app.actions", { screen: t("screens.worklist") })}
        labels={ui.actionBar}
        commands={[
          { id: "open", label: t("worklist.open"), icon: "folder", disabled: !row, disabledReason: pick, onSelect: () => row && navigate(pathTo("record", row.id)) },
          { id: "start", label: t("worklist.start"), icon: "wrench", disabled: row?.status !== "waiting", disabledReason: row ? t("worklist.onlyWaiting") : pick, onSelect: () => row && act(row.id, (d) => start(d, row.id), t("worklist.started", { id: row.id })) },
          {
            id: "transfer",
            label: t("worklist.transfer"),
            icon: "arrow-right",
            disabled: !movable,
            disabledReason: row ? t("worklist.onlyOpen") : pick,
            items: DEPARTMENTS.filter((d) => d !== row?.department).map((d) => ({ label: t(`departments.${d}`), onSelect: () => row && act(row.id, (x) => transfer(x, row.id, d), t("worklist.transferred", { id: row.id, department: t(`departments.${d}`) })) })),
          },
          { id: "pay", label: t("worklist.pay"), icon: "tag", disabled: row?.status !== "toPay", disabledReason: row ? t("worklist.onlyToPay") : pick, onSelect: () => row && navigate(pathTo("billing", row.id)) },
          { id: "print", label: t("worklist.label"), icon: "file-text", disabled: !row, disabledReason: pick, onSelect: () => notify(t("app.printed")) },
        ]}
        record={{ search: { label: t("app.find"), icon: "search", chord: "F9", onSelect: focusSearch } }}
      />
      <form
        className="desk-panel desk-filters"
        aria-label={t("worklist.filters")}
        onSubmit={(e) => {
          e.preventDefault();
          apply(typed);
        }}
      >
        <div ref={search} className="desk-filters-search">
          <SearchInput name="q" autoComplete="off" placeholder={t("worklist.search")} aria-label={t("worklist.search")} labels={ui.searchInput} value={typed.q} onChange={(e) => setTyped({ ...typed, q: e.target.value })} onClear={() => { setTyped({ ...typed, q: "" }); apply({ ...typed, q: "" }); }} />
        </div>
        <Select
          label={t("ticket.department")}
          hideLabel
          name="department"
          value={typed.department}
          onChange={(e) => {
            const next = { ...typed, department: e.target.value as Scope["department"] };
            setTyped(next);
            apply(next);
          }}
          options={[{ value: "", label: t("worklist.allDepartments") }, ...DEPARTMENTS.map((d) => ({ value: d, label: t(`departments.${d}`) }))]}
        />
        <Button type="submit" variant="primary" icon="search">{t("worklist.apply")}</Button>
        <IconButton icon="undo" label={t("worklist.reset")} onClick={reset} />
        <span className="desk-muted desk-end">{t("worklist.updated", { time: date(NOW, true) })}</span>
      </form>
      <Card
        className="desk-fill"
        flush
        headingLevel={2}
        title={t("worklist.tickets")}
        titleAside={
          <span className="desk-chips" role="group" aria-label={t("worklist.status")}>
            {STATUSES.map((s) => (
              <FilterChip key={s} pressed={status === s} count={found.filter((x) => x.status === s).length} onClick={() => { setStatus(s); setPage(1); }}>
                {t(`status.${s}`)}
              </FilterChip>
            ))}
            <FilterChip pressed={status === ""} count={found.length} onClick={() => { setStatus(""); setPage(1); }}>{t("worklist.all")}</FilterChip>
          </span>
        }
        actions={
          <>
            {filtersOn ? <Button size="sm" variant="ghost" icon="close" onClick={() => setFilters({})} aria-label={t("worklist.clearFilters")}>{t("worklist.filtered", { n: filtersOn })}</Button> : null}
            <ColumnMenu
              size="sm"
              labels={ui.columnMenu}
              columns={columns.map((c) => ({ key: c.key, label: String(c.header), required: c.key === "id" || c.key === "customer" }))}
              hidden={new Set(cols.hidden)}
              onHiddenChange={(next) => {
                keepColumns({ ...cols, hidden: [...next] });
                // A filter nobody can see would hide rows for no reason.
                setFilters(Object.fromEntries(Object.entries(filters).filter(([k]) => !next.has(k))));
              }}
              onReset={() => keepColumns(NO_COLUMNS)}
            />
          </>
        }
      >
        <DataTable
          caption={t("screens.worklist")}
          labels={ui.dataTable}
          bare
          stack
          maxHeight="fill"
          rows={rows}
          rowKey={(x) => x.id}
          rowLabel={(x) => x.id}
          columns={columns}
          sort={sort}
          onSortChange={setSort}
          filters={filters}
          onFiltersChange={(next) => { setFilters(next); setPage(1); }}
          hiddenColumns={new Set(cols.hidden)}
          widths={cols.widths}
          onWidthsChange={(widths) => keepColumns({ ...cols, widths })}
          current={row?.id}
          onCurrentChange={setCurrent}
          empty={<EmptyState title={t("worklist.noMatch")} hint={t("worklist.noMatchHint")} actions={<Button size="sm" onClick={() => { reset(); setStatus(""); }}>{t("worklist.reset")}</Button>} />}
        />
        <Pagination page={page} pageSize={size} total={listed.length} onPageChange={setPage} pageSizeOptions={[20, 50, 100]} onPageSizeChange={(n) => { setSize(n); setPage(1); }} labels={ui.pagination} />
      </Card>
    </div>
  );
}
