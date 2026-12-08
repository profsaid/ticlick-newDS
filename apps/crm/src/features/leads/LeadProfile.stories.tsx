import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/LeadProfile';

export default { title: 'Pages/Leads/Lead Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#lead` — `pgLead`: Omar Khaled #9847253, Current Status No Answer (10-stage pipeline), Application tab. */
export const Default: Story = { render: () => <P.Default /> };
