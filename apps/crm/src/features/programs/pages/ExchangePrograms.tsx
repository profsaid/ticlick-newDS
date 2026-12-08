// Page `ExchangePrograms` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PROGRAM_COLUMNS, type ProgramRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';


/** `#programs` — `pgProgsEx`: 40 programs, 25 per page. */
export const Default = () => (
    <ListPage route="programs">
      <Card className="overflow-hidden"><TableToolbar variant="list" addLabel="Add" /><ResourceDataTable<ProgramRow> resource="sample__programs" variant="page" columns={PROGRAM_COLUMNS} /></Card>
    </ListPage>
  );
