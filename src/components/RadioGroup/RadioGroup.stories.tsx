import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "../Badge/Badge";
import { RadioGroup } from "./RadioGroup";

const shells = [
  { value: "pwsh", label: "PowerShell" },
  { value: "bash", label: "Git Bash" },
  { value: "cmd", label: "Command Prompt" },
];

const meta = {
  title: "Inputs/RadioGroup",
  component: RadioGroup,
  args: { name: "shell", label: "Default shell", options: shells, defaultValue: "pwsh" },
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const VerticalWithHints: Story = {
  args: {
    name: "run",
    label: "When a quick command runs",
    orientation: "vertical",
    defaultValue: "active",
    options: [
      { value: "active", label: "In the active session", hint: "Types into the focused terminal." },
      { value: "new", label: "In a new session", hint: "Opens a tab in the current worktree." },
      { value: "ask", label: "Ask every time" },
    ],
  },
};
export const DisabledOption: Story = {
  args: { options: [...shells.slice(0, 2), { value: "wsl", label: "WSL", hint: "Not installed", disabled: true }] },
};
export const Disabled: Story = { args: { disabled: true } };
export const Cards: Story = {
  args: {
    name: "app-type",
    label: "App type",
    variant: "card",
    columns: 2,
    defaultValue: "chat",
    options: [
      { value: "chat", label: "Chat app", hint: "Answers questions in a conversation.", icon: "chat" },
      { value: "workflow", label: "Workflow", hint: "Runs steps in order from a trigger.", icon: "workflow" },
      { value: "agent", label: "Agent", hint: "Picks tools on its own to reach a goal.", icon: "bot", badge: <Badge tone="accent">Beta</Badge> },
      { value: "report", label: "Report", hint: "Builds a report from a query.", icon: "layers", badge: <Badge tone="neutral">Soon</Badge>, disabled: true },
    ],
  },
};
export const CardsOneColumn: Story = {
  args: {
    name: "on-error",
    label: "When the checker fails",
    variant: "card",
    orientation: "vertical",
    defaultValue: "block",
    options: [
      { value: "block", label: "Block the request", hint: "Nothing reaches the model until the checker answers." },
      { value: "allow", label: "Let it through", hint: "The request goes on and the failure is logged." },
    ],
  },
};
export const Controlled: Story = {
  render: (args) => {
    const [v, setV] = useState("bash");
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <RadioGroup {...args} value={v} onChange={setV} />
        <small>Picked: {v}</small>
      </div>
    );
  },
};
export const Required: Story = { args: { name: "level", label: "Priority", required: true, options: [{ value: "1", label: "1 Now" }, { value: "2", label: "2 Urgent" }, { value: "3", label: "3 Can wait" }] } };
