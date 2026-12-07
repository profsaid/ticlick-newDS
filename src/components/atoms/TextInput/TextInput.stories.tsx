import type { Meta, StoryObj } from '@storybook/react';
import { TextInput } from './TextInput';

const meta = {
  title: 'Atoms/Text Input',
  component: TextInput,
  args: { placeholder: 'Enter program Name', 'aria-label': 'Program Name', size: '48' },
  argTypes: { size: { control: 'select', options: ['48', '44', '40', '36'] }, error: { control: 'boolean' }, disabled: { control: 'boolean' } },
  decorators: [(S) => <div className="w-[360px]"><S /></div>],
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Value: Story = { args: { defaultValue: 'Work and Travel USA' } };
export const Focus: Story = { play: async ({ canvasElement }) => { canvasElement.querySelector('input')?.focus(); } };
export const Error: Story = { args: { error: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Work and Travel USA' } };
export const Height44: Story = { args: { size: '44' } };
export const Height40: Story = { args: { size: '40' } };
export const Height36: Story = { args: { size: '36' } };
