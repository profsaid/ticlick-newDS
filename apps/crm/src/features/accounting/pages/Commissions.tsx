// Page `Commissions` — one component per state; ../routes.tsx says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { StatCard } from '@/components/molecules/StatCard';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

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
  return <ListPage route="commissions" stats={<Kpis />} statsOpen={open} onToggleStats={() => setOpen(!open)}><FixtureTable fixture={'commissions' satisfies ResourceKey} add="Add Commission" exportBtn /></ListPage>;
};

/** `#commissions` — `pgCommissions`: the dashboard cards are hidden until the status-bar toggle is pressed. */
export const Default = () => <Page open={false} />;
/** Dashboard cards shown. */
export const DashboardOpen = () => <Page open />;
