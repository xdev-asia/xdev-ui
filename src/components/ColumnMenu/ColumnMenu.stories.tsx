import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ColumnMenu } from "./ColumnMenu";

const meta = {
  title: "Data/ColumnMenu",
  component: ColumnMenu,
  args: {
    columns: [{ key: "code", label: "Code", required: true }, { key: "name", label: "Customer", required: true }, { key: "phone", label: "Phone" }, { key: "due", label: "Due" }],
    hidden: new Set(["phone"]),
    onHiddenChange: () => {},
    placement: "bottom-start",
  },
} satisfies Meta<typeof ColumnMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [hidden, setHidden] = useState(new Set(args.hidden));
    return <ColumnMenu {...args} hidden={hidden} onHiddenChange={setHidden} onReset={() => setHidden(new Set())} />;
  },
};
