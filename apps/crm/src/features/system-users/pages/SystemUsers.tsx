// Page `SystemUsers` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

const TABS = [{ label: 'Staff', count: 19 }, { label: 'Partners', count: 2 }, { label: 'Roles & Permissions' }];
const PAGES: Record<string, { f: ResourceKey; add: string; ng?: boolean }> = { Staff: { f: 'system-users__staff', add: 'Add User' }, Partners: { f: 'system-users__partners', add: 'Add Partner', ng: true }, 'Roles & Permissions': { f: 'system-users__roles', add: 'Add Role', ng: true } };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  return <ListPage route="system-users" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}><FixtureTable key={tab} fixture={PAGES[tab].f} add={PAGES[tab].add} toolbar={PAGES[tab].ng ? { groupable: false } : undefined} /></ListPage>;
};

/** `#system-users` — `pgSysUsers`, Staff tab (19 users). */
export const Staff = () => <Page tab="Staff" />;
/** Partners tab. */
export const Partners = () => <Page tab="Partners" />;
/** Roles & Permissions tab. */
export const RolesAndPermissions = () => <Page tab="Roles & Permissions" />;
