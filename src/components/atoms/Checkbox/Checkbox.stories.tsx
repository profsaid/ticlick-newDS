import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  args: { 'aria-label': 'Select row', defaultChecked: false },
  argTypes: { indeterminate: { control: 'boolean' }, disabled: { control: 'boolean' }, checked: { control: 'boolean' } },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { indeterminate: true } };
export const Focus: Story = { play: async ({ canvasElement }) => { canvasElement.querySelector('input')?.focus(); } };
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };
