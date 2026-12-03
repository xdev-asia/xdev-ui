import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DownloadButton } from "./DownloadButton";

const later = <T,>(value: T, fail = false): Promise<T> => new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error("403")) : resolve(value)), 900));

const meta = {
  title: "Actions/DownloadButton",
  component: DownloadButton,
  args: {
    filename: "triage-bot.postman_collection.json",
    type: "application/json",
    children: "Download Postman collection",
    build: () => later(JSON.stringify({ info: { name: "Triage bot" } }, null, 2)),
    onError: fn(),
  },
} satisfies Meta<typeof DownloadButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Click it: busy for a moment, then the failed state. Click again to retry. */
export const Fails: Story = { args: { build: () => later("", true) } };
export const SmallGhost: Story = { args: { size: "sm", variant: "ghost", children: "Read object" } };
export const Disabled: Story = { args: { disabled: true } };
export const Vietnamese: Story = { args: { children: "Tải bộ sưu tập Postman", build: () => later("", true), labels: { failed: "Tải thất bại, thử lại" } } };
