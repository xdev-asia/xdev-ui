import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ConfirmDialog } from "./ConfirmDialog";

const fail = (): Promise<void> => new Promise((_, reject) => setTimeout(() => reject(new Error("You no longer manage this workspace.")), 900));

const meta = {
  title: "Overlays/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    modal: false,
    title: "Delete knowledge base Ward 4?",
    message: "Its 12 documents and their embeddings are removed. This cannot be undone.",
    confirmLabel: "Delete knowledge base",
    onCancel: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Danger: Story = {};
/** Click the confirm button: it is busy for a moment, then the error shows and the dialog stays open. */
// `fn(fail)`, not `fail`: the meta's `onConfirm` is a Storybook mock, so the story's must be one too.
export const FailsThenShowsError: Story = { args: { onConfirm: fn(fail) } };
export const TypeToConfirm: Story = {
  args: { title: "Delete workspace Ward 4?", message: "Every app, knowledge base and member goes with it.", requireText: "ward-4", confirmLabel: "Delete workspace" },
};
export const NotADelete: Story = {
  args: { title: "Sign out of every other device?", message: "They need your password again.", confirmIcon: "sign-out", confirmLabel: "Sign out other devices" },
};
export const Default: Story = {
  args: { tone: "default", title: "Duplicate app Triage bot?", message: "The copy starts as a draft with the same prompt and tools.", confirmLabel: "Duplicate" },
};
export const Vietnamese: Story = {
  args: {
    title: "Xoá kho tri thức Khoa 4?",
    message: "12 tài liệu và vector của chúng bị xoá. Không hoàn tác được.",
    confirmLabel: "Xoá kho tri thức",
    requireText: "khoa-4",
    labels: { cancel: "Huỷ", error: "Không thực hiện được. Thử lại.", typeToConfirm: (t) => `Gõ ${t} để xác nhận` },
  },
};
