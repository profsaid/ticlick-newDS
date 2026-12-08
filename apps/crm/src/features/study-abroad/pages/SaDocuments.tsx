// Page `SaDocuments` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import type { ResourceKey } from '@crm/data';

/** `#sa/documents` — `pgSaDocs`: document totals card, then the per-student document table. */
export const Default = () => (
    <ListPage route="sa/documents" chips={<ProgramChip variant="toolbar" label="All programs" count={2400} />}>
      <StatCardGroup items={[{ label: 'Pending', value: '2667', unit: 'DOCUMENTS' }, { label: 'Approved', value: '8498', unit: 'DOCUMENTS' }, { label: 'Rejected', value: '167', unit: 'DOCUMENTS' }, { label: 'Not uploaded', value: '668', unit: 'DOCUMENTS' }]} />
      <PaxCard><TableToolbar variant="list" showAdd={false} />
        <div className="flex items-center gap-4 text-xs text-grey-600 px-6 pt-1 pb-3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-secondary-1000"></span>Required by the program</span></div>
        <FixturePageTable fixture={'sa_documents' satisfies ResourceKey} /></PaxCard>
    </ListPage>
  );
