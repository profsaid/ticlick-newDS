import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CeTracker';

export default { title: 'Pages/Cultural Exchange/Tracker', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#tracker` — `paxPage('ceTrack')`, Active view: stage tabs, Completed / Exited (13 Dec: Archived is the last Filter panel field), the prototype's participants. */
export const Default: Story = { render: () => <P.Default /> };
/** Completed tab (v1.1.0). */
export const Completed: Story = { render: () => <P.Completed /> };
/** Exited tab (9 Dec): opens on Pending (withdrawal requests); Confirmed = exited participants. */
export const Exited: Story = { render: () => <P.Exited /> };
