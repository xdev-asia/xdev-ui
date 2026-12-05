import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CopyButton } from "./CopyButton";

const meta = {
  title: "Actions/CopyButton",
  component: CopyButton,
  args: { value: "sk-live-8f2c0d1e", onCopy: fn() },
} satisfies Meta<typeof CopyButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm", variant: "ghost" } };
export const NamedObject: Story = { args: { value: "https://chat.example.com/s/8f2c", labels: { copy: "Copy link", copied: "Link copied" } } };
export const Disabled: Story = { args: { disabled: true } };
export const Vietnamese: Story = { args: { labels: { copy: "Sao chép", copied: "Đã sao chép" } } };
