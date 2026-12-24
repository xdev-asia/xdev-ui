import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { StatusPage } from "./StatusPage";

const meta = {
  title: "Display/StatusPage",
  component: StatusPage,
  args: { kind: "404" },
} satisfies Meta<typeof StatusPage>;
export default meta;
type Story = StoryObj<typeof meta>;

const retry = <Button variant="primary">Try again</Button>;
const home = <Button variant="primary">Go to the home page</Button>;

export const Offline: Story = { args: { kind: "offline", actions: retry } };
export const SignIn: Story = { name: "401 Sign in", args: { kind: "401", actions: <Button variant="primary">Sign in</Button> } };
export const Forbidden: Story = { name: "403 No access", args: { kind: "403", actions: home, reference: "7f3a-19c2-e804" } };
export const NotFound: Story = { name: "404 Not found", args: { kind: "404", actions: <>{home}<Button>Go back</Button></> } };
export const TooMany: Story = { name: "429 Too many requests", args: { kind: "429", actions: retry } };
export const ServerError: Story = {
  name: "500 Server error",
  args: { kind: "500", time: "24 Dec 2026, 17:05", reference: "7f3a-19c2-e804", actions: <>{retry}<Button>Go to the home page</Button></> },
};
export const Maintenance: Story = { name: "503 Maintenance", args: { kind: "503", hint: "The work is planned to end at 22:30.", actions: retry } };
export const Timeout: Story = { name: "504 Timeout", args: { kind: "504", actions: retry } };
export const Vietnamese: Story = {
  args: { kind: "500", locale: "vi", time: "24/12/2026 17:05", reference: "7f3a-19c2-e804", actions: <Button variant="primary">Thử lại</Button> },
};
