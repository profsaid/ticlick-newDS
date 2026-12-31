// Page `Tasks` — one component per state; ../routes.ts says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Icon } from '@/components/atoms/Icon';
import { FixtureTable } from '@crm/shared/table/TablePage';
import { toast } from '@crm/shared/toast/toast';
import type { ResourceKey } from '@crm/data';

/** `#tasks` — `pgTasks` → `npShell` + `objTbl`: Default Workspace chip in the status bar, task table (the prototype's six sample tasks). */
export const Default = () => (
    <ListPage route="tasks" chips={<button type="button" className="h-8 px-2.5 rounded-lg border border-primary-200 bg-white hover:bg-primary-50 inline-flex items-center gap-1.5 text-sm font-medium text-grey-900" aria-haspopup="menu" onClick={() => toast('Workspaces — not part of this flow')}><Icon name="v:category" size={16} />Default Workspace<Icon name="v:chevD" size={14} /></button>}>
      <FixtureTable fixture={'tasks' satisfies ResourceKey} add="Add Task" />
    </ListPage>
  );
