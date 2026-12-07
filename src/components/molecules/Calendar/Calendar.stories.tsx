import type { Meta, StoryObj } from '@storybook/react';
import { Calendar } from './Calendar';

const meta = {
  title: 'Molecules/Calendar',
  component: Calendar,
  args: { value: '2026-11-28' },
  argTypes: {
    value: { control: 'text' },
    age: { control: 'boolean' },
    hint: { control: 'text' },
    mode: { control: 'select', options: ['d', 'm', 'y'] },
    onSelect: { action: 'select' },
    onClear: { action: 'clear' },
    onCancel: { action: 'cancel' },
  },
  // the calendar sits in the floating `.fc-ed.fc-ed-date` box (280 px, 12 px padding)
  decorators: [(S) => <div className="fc-ed fc-ed-date" style={{ position: 'relative', width: 280 }}><S /></div>],
} satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Days of a month with the selected day, today ringed, "Today" and "Clear Selection". */
export const Days: Story = {};
/** Nothing selected. */
export const NoSelection: Story = { args: { value: '' } };
/** Click the title: 12 years (« » move by 12 years). */
export const Years: Story = { args: { mode: 'y' } };
/** Pick a year, then the month of that year. */
export const Months: Story = { args: { mode: 'm' } };
/** Date of birth with a value: future days disabled, no "Today", hint line. */
export const DateOfBirth: Story = { args: { age: true, hint: 'Date of birth', value: '2002-05-14' } };
/** Date of birth empty: opens on the years around 18 years ago; the current year and later are disabled. */
export const DateOfBirthEmpty: Story = { args: { age: true, hint: 'Date of birth', value: '' } };
