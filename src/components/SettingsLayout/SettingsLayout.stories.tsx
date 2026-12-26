import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShell } from "../AppShell/AppShell";
import { BrandMark } from "../BrandMark/BrandMark";
import { Button } from "../Button/Button";
import { FormSection } from "../FormSection/FormSection";
import { NavList } from "../NavList/NavList";
import { Select } from "../Select/Select";
import { SettingRow } from "../SettingRow/SettingRow";
import { ShellTitle } from "../ShellTitle/ShellTitle";
import { Stack } from "../Stack/Stack";
import { Switch } from "../Switch/Switch";
import { SettingsLayout } from "./SettingsLayout";

const meta = { title: "Layout/SettingsLayout", component: SettingsLayout, parameters: { layout: "fullscreen" } } satisfies Meta<typeof SettingsLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = (
  <>
    <FormSection layout="plain" title="Assistant">
      <SettingRow controlId="on" label="Turn on the assistant" description="Shows its button in the top bar to owners and admins." control={<Switch id="on" aria-describedby="on-hint" defaultChecked />} />
      <SettingRow controlId="model" label="Model" description="It must be able to call tools." control={<Select id="model" aria-describedby="model-hint" defaultValue="d" options={[{ value: "d", label: "Workspace default" }]} />} />
    </FormSection>
  </>
);
const preview = (
  <Stack gap={4}>
    <span>Invite lan@example.com to the workspace.</span>
    <span>That changes the workspace, so please confirm.</span>
    <Stack direction="row" gap={2} justify="end">
      <Button>Do not invite</Button>
      <Button variant="primary">Send invitation</Button>
    </Stack>
  </Stack>
);
const shell = (page: ReactNode) => (
  <AppShell
    frame="sheet"
    brand={
      <>
        <BrandMark size={20} />
        <span>Acme</span>
      </>
    }
    nav={<NavList title="AI" value="assistant" items={[{ id: "assistant", label: "Admin assistant", icon: "chat" }, { id: "limits", label: "Agent limits", icon: "agents" }]} />}
    title={<ShellTitle icon="chat" title="Admin assistant" description="Reads the state of the workspace and does admin work for you." />}
  >
    {page}
  </AppShell>
);

export const Default: Story = {
  args: { children: null },
  render: () => shell(<SettingsLayout preview={preview} previewLabel="Example: asks before it invites someone">{rows}</SettingsLayout>),
};
export const WithoutPreview: Story = {
  args: { children: null },
  render: () => shell(<SettingsLayout>{rows}</SettingsLayout>),
};
