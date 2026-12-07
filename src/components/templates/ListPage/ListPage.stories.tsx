import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from './ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { StatCard } from '@/components/molecules/StatCard';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEADS, LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';

const meta: Meta<typeof ListPage> = { title: 'Templates/ListPage', component: ListPage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof ListPage>;
const T = DataTable as unknown as <R extends TableRow>(p: DataTableProps<R>) => JSX.Element;

const Table = () => (
  <Card className="mt-6 overflow-hidden">
    <TableToolbar variant="leads" addLabel="Add Leads" />
    <T<LeadRow> variant="page" columns={LEAD_COLUMNS} rows={LEADS} />
  </Card>
);
const Tabs2 = <Tabs value="leads" tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;
const Kpis = (
  <div className="grid grid-cols-4 gap-4">
    <StatCard label="Total Leads" value="1,385" icon="vx:profile-2user" />
    <StatCard label="New Leads" value="312" icon="vx:profile-2user" />
    <StatCard label="Conversion" value="46" icon="v:tickCircle" />
    <StatCard label="Avg Response Time" value="1.4d" icon="vx:clock" />
  </div>
);

/** Tabs, toolbar and a table that fills the page; the dashboard toggle sits in the status bar. */
export const Default: Story = { render: () => <ListPage route="leads" dashboardToggle tabs={Tabs2}><Table /></ListPage> };
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed: Story = { render: () => <ListPage route="leads" menuCollapsed dashboardToggle tabs={Tabs2}><Table /></ListPage> };
/** Stat cards open above the table (status-bar toggle pressed). */
export const StatsOpen: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return <ListPage route="leads" tabs={Tabs2} stats={Kpis} statsOpen={open} onToggleStats={() => setOpen(!open)}><Table /></ListPage>;
  },
};
