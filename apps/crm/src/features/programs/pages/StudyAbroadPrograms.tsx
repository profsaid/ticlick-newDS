// Page `StudyAbroadPrograms` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { Button } from '@/components/atoms/Button';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FixturePageTable } from '@crm/shared/table/PaxCard';
import type { ResourceKey } from '@crm/data';

/** `#sa/programs` — `pgProgsSa`: Program Finder button, countries as flags. */
export const Default = () => (
    <ListPage route="sa/programs">
      <Card className="overflow-hidden"><TableToolbar variant="list" addLabel="Add" extra={<Button variant="white" iconLeft="tc:program-finder" iconSize={20}>Program Finder</Button>} /><FixturePageTable fixture={'sa_programs' satisfies ResourceKey} /></Card>
    </ListPage>
  );
