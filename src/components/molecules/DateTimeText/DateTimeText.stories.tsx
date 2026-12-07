import type { Meta, StoryObj } from '@storybook/react';
import { DateTimeText } from './DateTimeText';

const meta = {
  title: 'Molecules/DateTimeText',
  component: DateTimeText,
  args: { date: '2026-11-28', time: '15:30' },
  argTypes: { date: { control: 'text' }, time: { control: 'text' } },
  decorators: [(S) => <div className="text-sm" style={{ width: 220 }}><S /></div>],
} satisfies Meta<typeof DateTimeText>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Date in the cell colour, " · 3:30 PM" in grey. */
export const DateAndTime: Story = {};
/** Morning time. */
export const Morning: Story = { args: { time: '09:05' } };
/** No time: the date alone. */
export const DateOnly: Story = { args: { time: '' } };
