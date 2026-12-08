import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DashboardPage } from './DashboardPage';
import { StatCard } from '@/components/molecules/StatCard';

const meta: Meta<typeof DashboardPage> = { title: 'Templates/DashboardPage', component: DashboardPage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof DashboardPage>;

const TABS = [{ label: 'Lead Management' }, { label: 'Programs' }, { label: 'Accounting' }, { label: 'Employee' }];
const Kpis = (
  <div className="grid grid-cols-6 gap-4">
    <StatCard label="Total Leads" value="1,500" sub="+12% vs last month" icon="vx:profile-2user" />
    <StatCard label="New Leads" value="312" sub="Last 30 days" icon="vx:profile-2user" />
    <StatCard label="Conversion" value="46" sub="3.1% rate" icon="v:tickCircle" />
    <StatCard label="Avg Response Time" value="1.4d" icon="vx:clock" />
    <StatCard label="Follow-ups Created" value="120" icon="vx:calendar" />
    <StatCard label="Avg Converted Time" value="21d" icon="vx:chart" />
  </div>
);

const Page = ({ collapsed }: { collapsed?: boolean }) => {
  const [value, setValue] = useState('Lead Management');
  return <DashboardPage menuCollapsed={collapsed} tabs={TABS} value={value} onChange={setValue}>{Kpis}</DashboardPage>;
};

/** Tab row, "<tab> Dashboard" heading with the Beta tag, then the cards of the tab. */
export const Default: Story = { render: () => <Page /> };
/** Side menu collapsed. */
export const SidebarCollapsed: Story = { render: () => <Page collapsed /> };
