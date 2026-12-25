import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar } from "../Avatar/Avatar";
import { EmptyState } from "../EmptyState/EmptyState";
import { StatusDot } from "../StatusDot/StatusDot";
import { DataTable, type DataTableColumn, type TableSort } from "./DataTable";
import { ColumnMenu } from "../ColumnMenu/ColumnMenu";
import { filterTableRows, sortTableRows } from "./table-helpers";
import { moveItem } from "./table-reorder";

interface Row { id: string; name: string; email: string; status: "ok" | "warn" }
const data: Row[] = [
  { id: "1", name: "Ada Lovelace", email: "ada@example.com", status: "ok" },
  { id: "2", name: "Grace Hopper", email: "grace@example.com", status: "warn" },
  { id: "3", name: "Linus T", email: "linus@example.com", status: "ok" },
];
const columns: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", sortable: true, cell: (r) => <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><Avatar name={r.name} size="sm" />{r.name}</span> },
  { key: "email", header: "Email", mono: true, hideNarrow: true, cell: (r) => r.email },
  { key: "status", header: "Status", cell: (r) => <StatusDot tone={r.status} label={r.status === "ok" ? "Active" : "Invited"} /> },
];

const meta = {
  title: "Data/DataTable",
  component: DataTable<Row>,
  args: { columns, rows: data, rowKey: (r: Row) => r.id, caption: "Users" },
} satisfies Meta<typeof DataTable<Row>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Interactive: Story = {
  render: (args) => {
    const [sort, setSort] = useState<TableSort | null>(null);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const rows = sortTableRows(data, sort, (r, k) => (k === "name" ? r.name : r.email));
    return <DataTable {...args} rows={rows} sort={sort} onSortChange={setSort} selected={selected} onSelectedChange={setSelected} rowLabel={(r) => r.name} />;
  },
};
export const Loading: Story = { args: { rows: [], loading: true } };
export const Empty: Story = { args: { rows: [], empty: <EmptyState icon="accounts" title="No users yet" hint="Create the first user to get started." /> } };
/** Drag a handle, or focus it and press Space, the arrow keys, then Space again. Sorting turns reorder off. */
export const Reorderable: Story = {
  render: (args) => {
    const [rows, setRows] = useState(data);
    const [sort, setSort] = useState<TableSort | null>(null);
    const shown = sortTableRows(rows, sort, (r, k) => (k === "name" ? r.name : r.email));
    return (
      <DataTable
        {...args}
        rows={shown}
        sort={sort}
        onSortChange={setSort}
        rowLabel={(r) => r.name}
        reorderable
        onReorder={(from, to) => setRows((prev) => moveItem(prev, from, to))}
      />
    );
  },
};

interface Ticket { id: string; customer: string; phone: string; device: string; state: string; due: string }
const STATES = [{ value: "waiting", label: "Waiting" }, { value: "working", label: "In progress" }, { value: "done", label: "Done" }];
const tickets: Ticket[] = Array.from({ length: 60 }, (_, i) => ({
  id: `T-${String(1001 + i)}`,
  customer: ["Lan Trần", "Nguyễn Hữu Phước", "Grace Hopper", "Đặng Thuỵ Vy"][i % 4]!,
  phone: `0900 000 ${String(100 + i)}`,
  device: ["Laptop, 14 inch", "Phone", "Receipt printer"][i % 3]!,
  state: STATES[i % 3]!.value,
  due: `${String(1 + (i % 28)).padStart(2, "0")}/12/2026`,
}));
/** A long, wide list: the header stays, each column has a filter, widths can be changed and columns hidden. */
export const LongList: StoryObj = {
  render: () => {
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [widths, setWidths] = useState<Record<string, number>>({});
    const [hidden, setHidden] = useState<Set<string>>(new Set());
    const [current, setCurrent] = useState<string | null>("T-1002");
    const cols: DataTableColumn<Ticket>[] = [
      { key: "id", header: "Ticket", mono: true, sticky: "start", filter: "text", resizable: true, cell: (r) => r.id },
      { key: "customer", header: "Customer", filter: "text", resizable: true, cell: (r) => r.customer },
      { key: "phone", header: "Phone", filter: "text", resizable: true, cell: (r) => r.phone },
      { key: "device", header: "Device", filter: "text", resizable: true, cell: (r) => r.device },
      { key: "state", header: "Status", filter: STATES, resizable: true, cell: (r) => <StatusDot tone={r.state === "done" ? "ok" : r.state === "working" ? "accent" : "neutral"} label={STATES.find((s) => s.value === r.state)!.label} /> },
      { key: "due", header: "Due", align: "end", resizable: true, cell: (r) => r.due },
    ];
    const rows = filterTableRows(tickets, cols, filters, (r, k) => r[k as keyof Ticket]);
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <div>
          <ColumnMenu
            placement="bottom-start"
            columns={cols.map((c) => ({ key: c.key, label: String(c.header), required: c.key === "id" || c.key === "customer" }))}
            hidden={hidden}
            onHiddenChange={setHidden}
            onReset={() => {
              setHidden(new Set());
              setWidths({});
            }}
          />
        </div>
        <DataTable caption="Tickets" rows={rows} rowKey={(r) => r.id} columns={cols} maxHeight="24rem" filters={filters} onFiltersChange={setFilters} widths={widths} onWidthsChange={setWidths} hiddenColumns={hidden} current={current} onCurrentChange={setCurrent} empty={<EmptyState title="No ticket matches" hint="Change or clear the filters." />} />
      </div>
    );
  },
};
