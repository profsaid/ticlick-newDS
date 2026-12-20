// Page `SystemUsers` — one component per state; ../routes.ts says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';
import { useRememberedTab } from '@crm/shared/tabs/rememberedTab';

const TABS = [{ label: 'Staff', count: 19 }, { label: 'Partners', count: 3 }, { label: 'Roles & Permissions' }];
const PAGES: Record<string, { f: ResourceKey; add: string; ng?: boolean }> = { Staff: { f: 'system-users__staff', add: 'Add User' }, Partners: { f: 'system-users__partners', add: 'Add Partner', ng: true }, 'Roles & Permissions': { f: 'system-users__roles', add: 'Add Role', ng: true } };
const Page = ({ tab: first, remember }: { tab: string; remember?: boolean }) => {
  const [tab, setTab] = useRememberedTab('system-users', Object.keys(PAGES), first, remember);
  return <ListPage route="system-users" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}><FixtureTable key={tab} fixture={PAGES[tab].f} add={PAGES[tab].add} toolbar={PAGES[tab].ng ? { groupable: false } : undefined} /></ListPage>;
};

/** `#system-users` — `pgSysUsers`, Staff tab (19 users). */
export const Staff = () => <Page tab="Staff" remember />;
/** Partners tab. */
export const Partners = () => <Page tab="Partners" />;
/** Roles & Permissions tab. */
export const RolesAndPermissions = () => <Page tab="Roles & Permissions" />;
