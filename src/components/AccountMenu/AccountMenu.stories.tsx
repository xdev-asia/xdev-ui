import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountMenu } from "./AccountMenu";

const meta = {
  title: "Navigation/AccountMenu",
  component: AccountMenu,
  args: {
    label: "Account",
    name: "Trần Đức Duy",
    detail: "duy@example.com",
    items: [{ label: "Profile", href: "#profile" }, { label: "Settings", href: "#settings" }, { type: "separator" }, { label: "Sign out" }],
  },
} satisfies Meta<typeof AccountMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithPicture: Story = { args: { src: "https://ui.xdev.asia/avatar.png" } };
