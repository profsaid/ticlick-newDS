// Page `Accounting` — one component per state; ../routes.ts says which one each route renders.
import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';
import type { TableFixture } from '@crm/shared/table/cells';
import { useLedger } from '@crm/shared/ledger/store';
import { invoiceTable, paymentTable } from '@crm/shared/ledger/accounting';

const TABS = [{ label: 'Invoices' }, { label: 'Payments' }, { label: 'Products' }];
const PAGES: Record<string, { f: ResourceKey; add: string; exp: boolean; ng?: boolean }> = { Invoices: { f: 'accounting__invoices', add: 'Add Invoice', exp: true }, Payments: { f: 'accounting__payments', add: 'Add Payment', exp: true, ng: true }, Products: { f: 'accounting__products', add: 'Add Product', exp: false, ng: true } };
const SA_FIXTURE: Partial<Record<string, ResourceKey>> = { Invoices: 'accounting__sa-invoices', Payments: 'accounting__sa-payments' };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  /* Invoices and Payments read the invoice ledger (the same records as the tracker, the side profile and Refund) */
  /* `#sa/accounting` keeps the sample rows: the prototype replaces the page of `accounting` only */
  const sa = useLocation().pathname.startsWith('/sa/');
  const { ready, version } = useLedger(tab !== 'Products' && !sa);
  const map = useCallback((fx: TableFixture) => (ready && !sa ? (tab === 'Invoices' ? invoiceTable : paymentTable)(fx) : undefined), [tab, ready, version, sa]); // eslint-disable-line react-hooks/exhaustive-deps
  return <ListPage route="accounting" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} autoIcons={false} />}><FixtureTable key={tab} map={tab === 'Products' || sa ? undefined : map} fixture={(sa && SA_FIXTURE[tab]) || PAGES[tab].f} add={PAGES[tab].add} exportBtn={PAGES[tab].exp} toolbar={PAGES[tab].ng ? { groupable: false } : undefined} /></ListPage>;
};

/** `#accounting` — `pgAccounting`, Invoices tab. */
export const Invoices = () => <Page tab="Invoices" />;
/** Payments tab. */
export const Payments = () => <Page tab="Payments" />;
/** Products tab. */
export const Products = () => <Page tab="Products" />;
