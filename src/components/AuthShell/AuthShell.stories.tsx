import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandMark } from "../BrandMark/BrandMark";
import { Button } from "../Button/Button";
import { Field } from "../Field/Field";
import { Stack } from "../Stack/Stack";
import { AuthShell } from "./AuthShell";

const meta = {
  title: "Layout/AuthShell",
  component: AuthShell,
  parameters: { layout: "fullscreen" },
  args: {
    brand: (
      <>
        <BrandMark variant="tile" size={32} />
        <span>xDev account</span>
      </>
    ),
    headline: "One account for every xDev tool",
    tagline: "Sign in once; the desktop app, the console and the CLI follow.",
    footer: "© 2026 xDev",
    children: (
      <Stack gap={4}>
        <h1>Welcome back</h1>
        <Field label="Email" type="email" />
        <Field label="Password" type="password" />
        <Button variant="primary">Sign in</Button>
      </Stack>
    ),
  },
} satisfies Meta<typeof AuthShell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A dark stand-in picture: navy ground, two blue ribbons crossing, one orange point where they meet. */
const BACKDROP =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171d33"/><stop offset="1" stop-color="#06080e"/></linearGradient></defs>' +
      '<rect width="400" height="500" fill="url(#g)"/><path d="M0 90C140 120 260 200 400 250M0 250C140 200 260 120 400 90" stroke="#5b8cff" stroke-width="18" fill="none" opacity=".55"/>' +
      '<circle cx="200" cy="170" r="9" fill="#ff7a3d"/></svg>',
  );

export const Default: Story = {};
export const NoPitch: Story = { args: { headline: undefined, tagline: undefined } };
/** A dark picture fills the showcase; the pitch sits at its foot and the footer stays under the form. */
export const Backdrop: Story = { args: { backdrop: BACKDROP } };
