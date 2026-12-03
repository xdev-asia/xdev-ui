import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { EmptyState } from "../EmptyState/EmptyState";
import { Table, Tbody, Td, Th, Thead, Tr } from "./Table";

const runs = [
  { id: "run_8f2c", app: "Triage bot", status: "failed", tokens: 1284, detail: "Tool search_records timed out after 30 s." },
  { id: "run_77ab", app: "Discharge notes", status: "ok", tokens: 932, detail: "4 steps, 2 tool calls." },
];

function Runs({ bare = false }: { bare?: boolean }) {
  const [open, setOpen] = useState<string | null>("run_8f2c");
  return (
    <Table caption="Recent runs" bare={bare}>
      <Thead>
        <Tr>
          <Th>Run</Th>
          <Th>App</Th>
          <Th>Status</Th>
          <Th align="end">Tokens</Th>
          <Th width="min">
            <span className="x-sr-only">Actions</span>
          </Th>
        </Tr>
      </Thead>
      <Tbody>
        {runs.flatMap((r) => [
          <Tr key={r.id} selected={open === r.id}>
            <Td mono>{r.id}</Td>
            <Td>{r.app}</Td>
            <Td>
              <Badge tone={r.status === "ok" ? "ok" : "danger"}>{r.status}</Badge>
            </Td>
            <Td align="end">{r.tokens.toLocaleString("en")}</Td>
            <Td width="min">
              <Button size="sm" variant="ghost" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>
                {open === r.id ? "Hide" : "Details"}
              </Button>
            </Td>
          </Tr>,
          open === r.id ? (
            <Tr key={`${r.id}-detail`}>
              <Td colSpan={5}>{r.detail}</Td>
            </Tr>
          ) : null,
        ])}
      </Tbody>
    </Table>
  );
}

const meta = {
  title: "Data/Table",
  component: Table,
  args: { children: null },
  decorators: [(Story) => <div style={{ maxWidth: 640 }}><Story /></div>],
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ExpandableRows: Story = { render: () => <Runs /> };
export const BareInCard: Story = {
  render: () => (
    <Card title="Recent runs">
      <Runs bare />
    </Card>
  ),
};
export const RowHeaders: Story = {
  render: () => (
    <Table aria-label="Usage by day">
      <Thead>
        <Tr>
          <Th>Day</Th>
          <Th align="end">Turns</Th>
          <Th align="end">Tokens</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Th scope="row">2026-12-01</Th>
          <Td align="end">42</Td>
          <Td align="end">18,204</Td>
        </Tr>
        <Tr>
          <Th scope="row">2026-12-02</Th>
          <Td align="end">37</Td>
          <Td align="end">15,880</Td>
        </Tr>
      </Tbody>
    </Table>
  ),
};
export const Empty: Story = {
  render: () => (
    <Table caption="API keys">
      <Thead>
        <Tr>
          <Th>Name</Th>
          <Th>Created</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Td colSpan={2}>
            <EmptyState title="No API keys yet" hint="Create one to call this app from your code." />
          </Td>
        </Tr>
      </Tbody>
    </Table>
  ),
};
