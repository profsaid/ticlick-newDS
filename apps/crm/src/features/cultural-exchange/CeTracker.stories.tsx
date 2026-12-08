import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CeTracker';

export default { title: 'Pages/Cultural Exchange/Tracker', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#tracker` — `paxPage('ceTrack')`: stage tabs with counts, Table / Kanban switch, the prototype's first 25 participants. */
export const Default: Story = { render: () => <P.Default /> };
