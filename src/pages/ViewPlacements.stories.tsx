import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import placements from './fixtures/all-placements.json';
import hosts from './fixtures/host-companies.json';

export default { title: 'Pages/Placements/View Placements', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#all-placements` — `pgAllPlacements` (View Placements). */
export const Default: Story = { render: () => <ListPage route="all-placements"><FixtureTable fixture={placements as unknown as TableFixture} add="Add Placement" exportBtn /></ListPage> };
/** `#host-companies` — the Host Companies sub page of the same function. */
export const HostCompanies: Story = { render: () => <ListPage route="host-companies"><FixtureTable fixture={hosts as unknown as TableFixture} add="Add Host Company" /></ListPage> };
