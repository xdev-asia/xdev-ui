import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock } from "./CodeBlock";

const meta = {
  title: "Display/CodeBlock",
  component: CodeBlock,
  args: { language: "bash", code: "claude mcp add xdev-ui -- npx -y -p @xdev-asia/ui xdev-ui-mcp" },
  decorators: [(Story) => <div style={{ width: 520 }}><Story /></div>],
} satisfies Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Command: Story = {};
export const McpConfig: Story = {
  args: {
    language: "json",
    code: JSON.stringify({ mcpServers: { "xdev-ui": { command: "npx", args: ["-y", "-p", "@xdev-asia/ui", "xdev-ui-mcp"] } } }, null, 2),
  },
};
export const MaskedCopy: Story = {
  args: {
    language: "Set webhook",
    code: "https://api.telegram.org/bot71••••••/setWebhook?url=https://gw.example.dev/tg",
    copyText: "https://api.telegram.org/bot7123456:AAE-real-token/setWebhook?url=https://gw.example.dev/tg",
  },
};
export const WrappedProseWithScroll: Story = {
  args: {
    language: "Prompt sent",
    wrap: true,
    scroll: true,
    code: Array.from({ length: 12 }, (_, i) => `Step ${i + 1}: summarise the discharge note for the ward nurse in plain words, keeping every dose, route and time exactly as written.`).join("\n"),
  },
};
export const Vietnamese: Story = { args: { labels: { copy: "Sao chép", copied: "Đã chép" } } };
