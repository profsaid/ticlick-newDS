import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/PartnerProfile';

export default { title: 'Pages/Admin/Partner Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#partner/travel-gates` — a Partner: Financial Details (bank accounts, E-Wallets) and Activity Logs. */
export const TravelGates: Story = { render: () => <P.TravelGates /> };
/** A Partner with no bank accounts or e-wallets yet. */
export const Microsoft: Story = { render: () => <P.Microsoft /> };
/** A Sub-agent. */
export const NileEdu: Story = { render: () => <P.NileEdu /> };
