// Page `Accounting` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

const TABS = [{ label: 'Invoices' }, { label: 'Payments' }, { label: 'Products' }];
const PAGES: Record<string, { f: ResourceKey; add: string; exp: boolean; ng?: boolean }> = { Invoices: { f: 'accounting__invoices', add: 'Add Invoice', exp: true }, Payments: { f: 'accounting__payments', add: 'Add Payment', exp: true, ng: true }, Products: { f: 'accounting__products', add: 'Add Product', exp: false, ng: true } };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  return <ListPage route="accounting" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}><FixtureTable key={tab} fixture={PAGES[tab].f} add={PAGES[tab].add} exportBtn={PAGES[tab].exp} toolbar={PAGES[tab].ng ? { groupable: false } : undefined} /></ListPage>;
};

/** `#accounting` — `pgAccounting`, Invoices tab. */
export const Invoices = () => <Page tab="Invoices" />;
/** Payments tab. */
export const Payments = () => <Page tab="Payments" />;
/** Products tab. */
export const Products = () => <Page tab="Products" />;
