import type { Meta, StoryObj } from '@storybook/react';
import { DATES_LOG_DOT, StatusDot } from './StatusDot';

const meta = {
  title: 'Atoms/Status Dot',
  component: StatusDot,
  args: { variant: 'placement', className: 'bg-green-500' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['placement', 'dateLog', 'followUp'] },
    tone: { control: 'inline-radio', options: ['red', 'blue'] },
    className: { control: 'text' },
    label: { control: 'text' },
  },
} satisfies Meta<typeof StatusDot>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Placement: Story = {};
export const DatesLog: Story = {
  render: () => (
    <div className="flex items-center gap-4 text-sm text-grey-900">
      {Object.entries(DATES_LOG_DOT).map(([k, c]) => <span key={k} className="inline-flex items-center gap-2"><StatusDot variant="dateLog" className={c} />{k}</span>)}
    </div>
  ),
  name: 'Dates log',
};
export const FollowUpRed: Story = { args: { variant: 'followUp', tone: 'red', label: 'Overdue since 3 Dec', className: undefined }, name: 'Follow-up · red' };
export const FollowUpBlue: Story = { args: { variant: 'followUp', tone: 'blue', label: 'Due 12 Dec', className: undefined }, name: 'Follow-up · blue' };
