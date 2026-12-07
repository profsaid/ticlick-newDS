import type { Meta, StoryObj } from '@storybook/react';
import { FollowUpChip } from './FollowUpChip';

const meta = {
  title: 'Molecules/FollowUpChip',
  component: FollowUpChip,
  args: { variant: 'note', date: '2026-11-26', channel: 'WhatsApp', state: 'Upcoming' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['note', 'status'] },
    state: { control: 'select', options: ['Overdue', 'Today', 'Upcoming', 'Completed'] },
    channel: { control: 'select', options: ['WhatsApp', 'Call', 'Email'] },
    value: { control: 'select', options: ['', 'Overdue', 'Due today', 'Upcoming', 'Resolved'] },
  },
} satisfies Meta<typeof FollowUpChip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Note chip, upcoming, WhatsApp. */
export const Upcoming: Story = {};
/** Overdue, Call. */
export const Overdue: Story = { args: { date: '2026-11-20', channel: 'Call', state: 'Overdue' } };
/** Due today (yellow on notes), Email. */
export const DueToday: Story = { args: { date: '2026-11-25', channel: 'Email', state: 'Today' } };
/** Completed. */
export const Resolved: Story = { args: { date: '2026-11-22', channel: 'Call', state: 'Completed' } };
/** No channel chosen. */
export const WithoutChannel: Story = { args: { channel: undefined } };
/** Follow-ups table value: Overdue. */
export const StatusOverdue: Story = { args: { variant: 'status', value: 'Overdue' } };
/** Follow-ups table value: Due today. */
export const StatusDueToday: Story = { args: { variant: 'status', value: 'Due today' } };
/** Follow-ups table value: Upcoming. */
export const StatusUpcoming: Story = { args: { variant: 'status', value: 'Upcoming' } };
/** Follow-ups table value: Resolved. */
export const StatusResolved: Story = { args: { variant: 'status', value: 'Resolved' } };
/** Follow-ups table value: none (grey dash). */
export const StatusNone: Story = { args: { variant: 'status', value: '' } };
