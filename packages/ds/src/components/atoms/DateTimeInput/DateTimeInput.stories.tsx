import type { Meta, StoryObj } from '@storybook/react';
import { DateTimeInput } from './DateTimeInput';

const meta = {
  title: 'Atoms/Date Time Input',
  component: DateTimeInput,
  args: { type: 'date', 'aria-label': 'Date' },
  argTypes: { type: { control: 'select', options: ['date', 'time', 'datetime-local'] }, size: { control: 'select', options: ['48', '44', '40', '36'] }, error: { control: 'boolean' } },
} satisfies Meta<typeof DateTimeInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const DatePicker: Story = { name: 'Date', decorators: [(S) => <div className="w-[200px]"><S /></div>] };
export const TimePicker: Story = { name: 'Time', decorators: [(S) => <div className="w-[200px]"><S /></div>], args: { type: 'time', 'aria-label': 'Time' } };
export const DateTimeLocal: Story = { args: { type: 'datetime-local', 'aria-label': 'Interview date and time' }, decorators: [(S) => <div className="w-[260px]"><S /></div>] };
