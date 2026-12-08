// Page `Universities` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

/** `#universities` — `pgUniversities`: eight sample universities, Export + Add University. */
export const Default = () => <ListPage route="universities"><FixtureTable fixture={'universities' satisfies ResourceKey} add="Add University" exportBtn /></ListPage>;
