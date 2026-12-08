// Page `Tasks` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

/** `#tasks` — `pgTasks` → `npShell` + `objTbl`: Default Workspace chip in the status bar, task table (the prototype's six sample tasks). */
export const Default = () => (
    <ListPage route="tasks" chips={<ProgramChip variant="toolbar" label="Default Workspace" icon="v:category" />}>
      <FixtureTable fixture={'tasks' satisfies ResourceKey} add="Add Task" />
    </ListPage>
  );
