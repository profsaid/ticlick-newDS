// Page `Leads` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useLeadsTable } from '@crm/shared/tia/leadsTable';


const LeadsTabs = ({ route = 'leads' }: { route?: string }) => <Tabs value={route} tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;

const Page = ({ collapsed = false, stats = false }: { collapsed?: boolean; stats?: boolean }) => {
  const [open, setOpen] = useState(stats);
  /* selection and column filters are shared with Ask Tia ("Ask Tia about these", "Open in Leads with this filter") */
  const t = useLeadsTable();
  return (
    <ListPage route="leads" menuCollapsed={collapsed} dashboardToggle statsOpen={open} onToggleStats={() => setOpen(!open)} tabs={<LeadsTabs />}>
      <Card className="mt-6 overflow-hidden">
        <TableToolbar variant="leads" addLabel="Add Leads" />
        <ResourceDataTable<LeadRow> resource="sample__leads" variant="page" columns={LEAD_COLUMNS} selection={t.selection} onSelectionChange={t.onSelectionChange} filters={t.filters} onFiltersChange={t.onFiltersChange} />
      </Card>
    </ListPage>
  );
};

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's first 25 leads (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default = () => <Page />;
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed = () => <Page collapsed />;
