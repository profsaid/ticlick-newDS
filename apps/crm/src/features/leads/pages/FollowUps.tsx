// Page `FollowUps` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { PillTabs } from '@/components/molecules/PillTabs';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FOLLOWUP_COLUMNS, type FollowRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';


/** `#leads/follow-ups` — `pgFollow`, Unresolved tab: the prototype's first 25 follow-ups. */
export const Default = () => (
    <ListPage
      route="leads/follow-ups"
      dashboardToggle
      statsOpen={false}
      tabs={<Tabs value="leads/follow-ups" tabs={[{ label: 'Leads', value: 'leads', count: '1,385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]}><PillTabs variant="chip" value="Unresolved" tabs={[{ label: 'Unresolved', count: 700 }, { label: 'Resolved', count: 100 }]} /></Tabs>}
    >
      <Card className="mt-4 overflow-hidden">
        <TableToolbar variant="leads" showAdd={false} />
        <ResourceDataTable<FollowRow> resource="sample__followups" variant="page" columns={FOLLOWUP_COLUMNS} />
      </Card>
    </ListPage>
  );
