import type { Meta, StoryObj } from '@storybook/react';
import { Select } from './Select';

const meta = {
  title: 'Atoms/Select',
  component: Select,
  args: { options: [{ value: '', label: 'Select' }, 'WhatsApp', 'Call', 'Email'], className: 'inp', 'aria-label': 'Channel' },
  decorators: [(S) => <div className="w-[260px]"><S /></div>],
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const Value: Story = { args: { defaultValue: 'Call' } };
export const Disabled: Story = { args: { disabled: true } };
