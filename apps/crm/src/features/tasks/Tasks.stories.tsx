import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Tasks';

export default { title: 'Pages/Admin/Tasks', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#tasks` — `pgTasks` → `npShell` + `objTbl`: Default Workspace chip in the status bar, task table (the prototype's six sample tasks). */
export const Default: Story = { render: () => <P.Default /> };
