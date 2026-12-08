import type { Meta, StoryObj } from '@storybook/react';
import { FloatingLabelField } from './FloatingLabelField';
import { Icon } from '@/components/atoms/Icon';

const meta = {
  title: 'Atoms/Floating Label Field',
  component: FloatingLabelField,
  args: { label: 'Reminder Name', kind: 'input', defaultValue: 'Payment due' },
  argTypes: { kind: { control: 'select', options: ['input', 'select', 'box'] }, labelBackground: { control: 'text' } },
  decorators: [(S) => <div className="w-[320px] pt-3"><S /></div>],
} satisfies Meta<typeof FloatingLabelField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Input: Story = {};
export const Select: Story = { args: { kind: 'select', label: 'Condition', defaultValue: undefined, children: <><option>Equals</option><option>Greater</option></> } };
export const Box: Story = { args: { kind: 'box', label: 'Condition', defaultValue: undefined, children: <><span>Equals</span><Icon name="v:chevD" size={16} /></> } };
export const Focus: Story = { play: async ({ canvasElement }) => { canvasElement.querySelector('input')?.focus(); } };
