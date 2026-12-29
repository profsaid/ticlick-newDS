import type { Meta, StoryObj } from '@storybook/react';
import { StatCard, StatCardGroup } from './StatCard';

const meta = {
  title: 'Molecules/StatCard',
  component: StatCard,
  args: { label: 'Total Leads', value: '1,500', sub: '+12% vs last month', icon: 'vx:profile-2user' },
  argTypes: { icon: { control: 'text' }, valueClassName: { control: 'text' } },
} satisfies Meta<typeof StatCard>;
export default meta;
type Story = StoryObj<typeof meta>;
const narrow = [(S: () => JSX.Element) => <div style={{ width: 260 }}><S /></div>];

/** Reports KPI: value, sub line, icon tile. */
export const ValueAndSub: Story = { decorators: narrow };
/** No sub line. */
export const ValueOnly: Story = { decorators: narrow, args: { label: 'Participants', value: '350', sub: undefined, icon: 'vx:profile-2user' } };
/** No icon tile. */
export const WithoutIcon: Story = { decorators: narrow, args: { icon: undefined } };
/** Value coloured by its label (`STAT_C`): Pending. */
export const PendingTone: Story = { decorators: narrow, args: { label: 'Pending', value: '12', sub: undefined, icon: 'v:clock' } };
/** Row of stat cells in one card (`statCards`). */
export const Group: Story = {
  render: () => (
    <div style={{ width: 880 }}>
      <StatCardGroup items={[
        { label: 'Pending', value: 12, unit: 'DOCUMENTS' },
        { label: 'Approved', value: 48, unit: 'DOCUMENTS' },
        { label: 'Rejected', value: 3, unit: 'DOCUMENTS' },
        { label: 'Not uploaded', value: 9, unit: 'DOCUMENTS' },
      ]} />
    </div>
  ),
};
/** Group with the default (primary) value colour. */
export const GroupPrimary: Story = {
  render: () => (
    <div style={{ width: 880 }}>
      <StatCardGroup items={[
        { label: 'In progress', value: 14, unit: 'APPLICATIONS' },
        { label: 'Under review', value: 9, unit: 'APPLICATIONS' },
        { label: 'Approved by partner', value: 5, unit: 'APPLICATIONS' },
        { label: 'Approved', value: 21, unit: 'APPLICATIONS' },
      ]} />
    </div>
  ),
};
