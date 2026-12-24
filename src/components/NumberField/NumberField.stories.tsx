import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { NumberField, type NumberFieldLabels } from "./NumberField";
import type { NumberProblem } from "./number-text";

const VI: NumberFieldLabels = {
  invalid: "Nhập một số",
  whole: "Nhập số nguyên",
  decimals: (most) => `Tối đa ${most} chữ số thập phân`,
  digits: "Quá nhiều chữ số",
  range: (min, max) => (min !== null && max !== null ? `Nhập từ ${min} đến ${max}` : min !== null ? `Nhập từ ${min} trở lên` : `Nhập tối đa ${max}`),
  choose: "Bạn muốn nhập số nào?",
};

const meta = {
  title: "Inputs/NumberField",
  component: NumberField,
  args: { label: "Weight", unit: "kg", decimals: 1, value: 62.5, onChange: () => {} },
  decorators: [(Story) => <div style={{ width: 240 }}><Story /></div>],
  render: (args) => {
    const [value, setValue] = useState(args.value);
    const [problem, setProblem] = useState<NumberProblem | null>(null);
    return (
      <>
        <NumberField {...args} value={value} onChange={(v, p) => { setValue(v); setProblem(p); }} />
        <p style={{ fontSize: 12 }}>Value: {String(value)}{problem ? `, problem: ${problem}` : ""}</p>
      </>
    );
  },
} satisfies Meta<typeof NumberField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Required: Story = { args: { required: true, value: null } };
export const Limits: Story = { args: { label: "Pulse", unit: "/min", decimals: 0, min: 0, max: 400, value: 72, hint: "Usually 60 to 100." } };
/** Type 1.250 and leave the box: with decimals allowed it has two readings. */
export const Vietnamese: Story = { args: { label: "Khối lượng", unit: "g", decimals: 2, locale: "vi", labels: VI, value: 1250.5 } };
export const Money: Story = { args: { label: "Đơn giá", unit: "₫", decimals: 0, min: 0, locale: "vi", labels: VI, value: 1250000 } };
export const WithError: Story = { args: { error: "Weigh again: the last value was 26.5 kg." } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Disabled: Story = { args: { disabled: true, hint: "Only for children." } };
