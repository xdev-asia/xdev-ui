import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListRow } from "../ListRow/ListRow";
import { Button } from "../Button/Button";
import { List } from "./List";
import { useRowTravel } from "./useRowTravel";

const meta = {
  title: "Display/List",
  component: List,
  args: {
    children: [
      <ListRow key="a" as="li" title="Chrome on macOS" meta="Last active today" />,
      <ListRow key="b" as="li" title="xDev desktop · MacBook" meta="Last active yesterday" />,
    ],
  },
} satisfies Meta<typeof List>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Rows: Story = {};
export const Loose: Story = { args: { gap: 2 } };

/** `useRowTravel`: remove a row and bring it back; click fast, the rows turn round from where they are. */
export const RowsTravel: Story = {
  render: () => {
    const [rows, setRows] = useState([104, 103, 102, 101]);
    const [gone, setGone] = useState<{ id: number; at: number } | null>(null);
    const list = useRef<HTMLElement>(null);
    useRowTravel(list);
    const remove = (id: number): void => {
      setGone({ id, at: rows.indexOf(id) });
      setRows(rows.filter((r) => r !== id));
    };
    const undo = (): void => {
      if (gone) setRows([...rows.slice(0, gone.at), gone.id, ...rows.slice(gone.at)]);
      setGone(null);
    };
    return (
      <div style={{ display: "grid", gap: "var(--x-space-3)", justifyItems: "start" }}>
        <List ref={list} aria-label="Orders" style={{ width: "100%" }}>
          {rows.map((id) => (
            <ListRow key={id} as="li" title={`Order ${id}`} trailing={<Button size="sm" variant="ghost" aria-label={`Remove order ${id}`} onClick={() => remove(id)}>Remove</Button>} />
          ))}
        </List>
        <Button size="sm" variant="secondary" disabled={!gone} onClick={undo}>Undo</Button>
      </div>
    );
  },
};
