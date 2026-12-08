import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SystemUsers';

export default { title: 'Pages/Admin/System Users', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#system-users` — `pgSysUsers`, Staff tab (19 users). */
export const Staff: Story = { render: () => <P.Staff /> };
/** Partners tab. */
export const Partners: Story = { render: () => <P.Partners /> };
/** Roles & Permissions tab. */
export const RolesAndPermissions: Story = { render: () => <P.RolesAndPermissions /> };
