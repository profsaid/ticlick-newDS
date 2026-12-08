import type { Meta, StoryObj } from '@storybook/react';
import { DateStatePill, ProgramDatesCell } from './ProgramDatesCell';

const meta = {
  title: 'Molecules/ProgramDatesCell',
  component: ProgramDatesCell,
  args: { start: '01 Jun 2027', end: '30 Sep 2027', state: 'Waiting', open: false },
  argTypes: {
    state: { control: 'inline-radio', options: ['Waiting', 'Approved', 'Rejected'] },
    why: { control: 'text' },
    byAdmin: { control: 'boolean' },
    open: { control: 'boolean' },
  },
  decorators: [(S) => <div style={{ width: 230 }}><S /></div>],
} satisfies Meta<typeof ProgramDatesCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Pending: the participant entered the dates, the admin has not decided (orange). */
export const Pending: Story = {};
export const Approved: Story = { args: { state: 'Approved' } };
/** Rejected; the reason is in the tooltip. */
export const Rejected: Story = { args: { state: 'Rejected', why: 'Dates clash with the host company season' } };
/** Dates entered by the admin: approved, "set by admin" in the tooltip. */
export const SetByAdmin: Story = { args: { state: 'Approved', byAdmin: true } };
/** The participant has not entered the dates: "+ Add dates". */
export const AddDates: Story = { args: { start: '—', end: '—' } };
/** Popover open (`aria-expanded`). The popover is `DatesLogPopover`. */
export const PopoverOpen: Story = { args: { open: true } };
/** One date of the pair (Actual start date column). */
export const SingleDate: Story = {
  render: () => <DateStatePill which="start" date="01 Jun 2027" state="Approved" />,
};
/** One date of the pair, rejected. */
export const SingleDateRejected: Story = {
  render: () => <DateStatePill which="end" date="30 Sep 2027" state="Rejected" why="Dates clash with the host company season" />,
};
/** No date: dash. */
export const SingleDateEmpty: Story = {
  render: () => <DateStatePill date="—" />,
};
