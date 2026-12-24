import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { StatusDot } from "../StatusDot/StatusDot";
import { RecordHeader } from "./RecordHeader";

const meta = {
  title: "Data/RecordHeader",
  component: RecordHeader,
  args: {
    name: "Nguyễn Hữu Phước",
    code: "C-000412",
    facts: [
      { term: "Phone", value: "0900 000 412" },
      { term: "Device", value: "Laptop, 14 inch" },
      { term: "Received", value: "24/12/2026 08:40" },
    ],
  },
} satisfies Meta<typeof RecordHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAlerts: Story = { args: { avatar: true, alerts: <><Badge tone="danger">Credit hold</Badge><StatusDot tone="accent" label="In progress" /></> } };
/** Two customers share a name: the code and the facts tell them apart. */
export const LongName: Story = { args: { name: "Công Tằng Tôn Nữ Hoàng Phương Khánh Linh", alerts: <Badge tone="warn">Same name: C-000977</Badge> } };
