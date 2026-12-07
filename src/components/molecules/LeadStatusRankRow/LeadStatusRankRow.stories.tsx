import type { Meta, StoryObj } from '@storybook/react';
import { LeadStatusRankRow } from './LeadStatusRankRow';

const meta = {
  title: 'Molecules/LeadStatusRankRow',
  component: LeadStatusRankRow,
  args: { status: 'Contacted', rank: 'Hot' },
  argTypes: {
    status: { control: 'select', options: ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'] },
    rank: { control: 'inline-radio', options: ['Hot', 'Warm', 'Cold'] },
    onOpenStatus: { control: false },
    onOpenRank: { control: false },
  },
  // inside the side-profile header card
  decorators: [(S) => <div style={{ width: 340 }}><S /></div>],
} satisfies Meta<typeof LeadStatusRankRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Hot lead, Contacted. */
export const Hot: Story = {};
export const Warm: Story = { args: { status: 'Interested', rank: 'Warm' } };
export const Cold: Story = { args: { status: 'No Answer', rank: 'Cold' } };
