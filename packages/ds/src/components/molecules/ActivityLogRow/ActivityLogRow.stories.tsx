import type { Meta, StoryObj } from '@storybook/react';
import { ActivityLogRow, ActivityLogGroup } from './ActivityLogRow';
import { Button } from '@/components/atoms/Button';

const meta = {
  title: 'Molecules/ActivityLogRow',
  component: ActivityLogRow,
  decorators: [(S) => <div style={{ width: 720 }}><S /></div>],
  args: { actor: 'Ahmad Al-Mashaikh', action: <>changed the status to <b className="font-medium">Contacted</b></>, time: '20 Nov · 2:11 PM' },
  argTypes: { action: { control: false } },
} satisfies Meta<typeof ActivityLogRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One log line. */
export const Row: Story = {};
/** Whole log: header with "Select date", periods, an empty "Today" and one entry. */
export const Grouped: Story = {
  render: (a) => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-medium text-grey-1000">Activity Logs</h2>
        <Button variant="white" size="40" iconLeft="v:calendar" iconSize={18}>Select date</Button>
      </div>
      <ActivityLogGroup title="Today" empty="lead" />
      <ActivityLogGroup title="Earlier this week"><ActivityLogRow {...a} /></ActivityLogGroup>
      <ActivityLogGroup title="Earlier this month" />
      <ActivityLogGroup title="Older" />
    </div>
  ),
};
/** Period with nothing: "No activity for this lead yet." */
export const EmptyPeriod: Story = { render: () => <ActivityLogGroup title="Today" empty="lead" /> };
