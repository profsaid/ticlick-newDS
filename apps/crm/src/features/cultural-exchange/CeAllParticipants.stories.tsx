import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CeAllParticipants';

export default { title: 'Pages/Cultural Exchange/All Participants', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#all-participants` — `pgCeAll` (7 Dec): reached only from the page-title switcher; the live All Participants columns (Participant … WhatsApp Number, Arrival Flight, Return Flight, Actions), 25 sample rows. No stat cards; the dashboard toggle stays. The side menu keeps Applications lit. */
export const Default: Story = { render: () => <P.Default /> };
