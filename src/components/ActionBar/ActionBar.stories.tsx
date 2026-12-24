import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionBar } from "./ActionBar";

const noop = (): void => undefined;

const meta = {
  title: "Navigation/ActionBar",
  component: ActionBar,
  args: {
    label: "Intake actions",
    commands: [
      { id: "order", label: "Order services", icon: "list-checks", onSelect: noop },
      { id: "print", label: "Print label", icon: "tag", onSelect: noop, items: [{ label: "Print card" }, { label: "Print form" }] },
      { id: "urgent", label: "Urgent", icon: "zap", pressed: false, onSelect: noop },
      { id: "history", label: "History", icon: "history", disabled: true, disabledReason: "Load a customer first" },
    ],
    record: {
      close: { label: "Close", icon: "close", onSelect: noop },
      delete: { label: "Delete", icon: "trash", disabled: true, disabledReason: "Nothing saved yet" },
      search: { label: "Search", icon: "search", chord: "F9", onSelect: noop },
      create: { label: "New", icon: "plus", chord: "F8", onSelect: noop },
      primary: { label: "Save", icon: "save", chord: "Ctrl+S", onSelect: noop },
    },
  },
} satisfies Meta<typeof ActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Record: Story = {};
export const Narrow: Story = { decorators: [(Story) => <div style={{ width: 640 }}><Story /></div>] };
export const Review: Story = {
  args: {
    label: "Approval actions",
    commands: [{ id: "history", label: "History", icon: "history", onSelect: noop }],
    record: {
      close: { label: "Close", icon: "close", onSelect: noop },
      decisions: [
        { id: "reject", label: "Reject", onSelect: noop },
        { id: "undo", label: "Undo approval", disabled: true, disabledReason: "Not approved yet" },
      ],
      primary: { label: "Approve", icon: "check", onSelect: noop },
    },
  },
};
