import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/ViewPlacements';

export default { title: 'Pages/Placements/View Placements', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#all-placements` — `pgAllPlacements` (View Placements). */
export const Default: Story = { render: () => <P.Default /> };
/** `#host-companies` — the Host Companies sub page of the same function. */
export const HostCompanies: Story = { render: () => <P.HostCompanies /> };
