import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import staff from './fixtures/system-users__staff.json';
import partners from './fixtures/system-users__partners.json';
import roles from './fixtures/system-users__roles.json';

export default { title: 'Pages/Admin/System Users', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const TABS = [{ label: 'Staff', count: 19 }, { label: 'Partners', count: 2 }, { label: 'Roles & Permissions' }];
const PAGES: Record<string, { f: unknown; add: string }> = { Staff: { f: staff, add: 'Add User' }, Partners: { f: partners, add: 'Add Partner' }, 'Roles & Permissions': { f: roles, add: 'Add Role' } };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  return <ListPage route="system-users" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} />}><FixtureTable key={tab} fixture={PAGES[tab].f as TableFixture} add={PAGES[tab].add} /></ListPage>;
};

/** `#system-users` — `pgSysUsers`, Staff tab (19 users). */
export const Staff: Story = { render: () => <Page tab="Staff" /> };
/** Partners tab. */
export const Partners: Story = { render: () => <Page tab="Partners" /> };
/** Roles & Permissions tab. */
export const RolesAndPermissions: Story = { render: () => <Page tab="Roles & Permissions" /> };
