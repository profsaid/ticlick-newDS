import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Leads';

export default { title: 'Pages/Leads/Leads', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's first 25 leads (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default: Story = { render: () => <P.Default /> };
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed: Story = { render: () => <P.SidebarCollapsed /> };
