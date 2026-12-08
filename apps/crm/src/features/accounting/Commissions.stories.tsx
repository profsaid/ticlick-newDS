import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Commissions';

export default { title: 'Pages/Admin/Commissions', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#commissions` — `pgCommissions`: the dashboard cards are hidden until the status-bar toggle is pressed. */
export const Default: Story = { render: () => <P.Default /> };
/** Dashboard cards shown. */
export const DashboardOpen: Story = { render: () => <P.DashboardOpen /> };
