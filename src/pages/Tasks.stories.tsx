import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import tasks from './fixtures/tasks.json';

export default { title: 'Pages/Admin/Tasks', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#tasks` — `pgTasks` → `npShell` + `objTbl`: Default Workspace chip in the status bar, task table (the prototype's six sample tasks). */
export const Default: Story = {
  render: () => (
    <ListPage route="tasks" chips={<ProgramChip variant="toolbar" label="Default Workspace" icon="v:category" />}>
      <FixtureTable fixture={tasks as unknown as TableFixture} add="Add Task" />
    </ListPage>
  ),
};
