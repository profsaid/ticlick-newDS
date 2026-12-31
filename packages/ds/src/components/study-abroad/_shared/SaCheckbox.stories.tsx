import type { Meta, StoryObj } from '@storybook/react';
import { SaCheckbox } from './SaCheckbox';

const meta = {
  title: 'Study Abroad/SaCheckbox',
  component: SaCheckbox,
  args: { 'aria-label': 'Select row' },
  decorators: [(S) => <div className="sa-root"><S /></div>],
} satisfies Meta<typeof SaCheckbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Indeterminate: Story = { args: { indeterminate: true } };
export const Disabled: Story = { args: { disabled: true } };
