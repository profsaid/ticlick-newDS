import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { StatCard } from '@/components/molecules/StatCard';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/commissions.json';

export default { title: 'Pages/Admin/Commissions', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const Kpis = () => (
  <div className="grid grid-cols-4 gap-4">
    <StatCard label="Total Commissions" value="$18,450" icon="tc:commission" />
    <StatCard label="Earned" value="$12,300" icon="v:tickCircle" />
    <StatCard label="Pending payout" value="$6,150" icon="vx:clock" />
    <StatCard label="Partners" value="2" icon="vx:profile-2user" />
  </div>
);
const Page = ({ open: first }: { open: boolean }) => {
  const [open, setOpen] = useState(first);
  return <ListPage route="commissions" stats={<Kpis />} statsOpen={open} onToggleStats={() => setOpen(!open)}><FixtureTable fixture={data as unknown as TableFixture} add="Add Commission" exportBtn /></ListPage>;
};

/** `#commissions` — `pgCommissions`: the dashboard cards are hidden until the status-bar toggle is pressed. */
export const Default: Story = { render: () => <Page open={false} /> };
/** Dashboard cards shown. */
export const DashboardOpen: Story = { render: () => <Page open /> };
