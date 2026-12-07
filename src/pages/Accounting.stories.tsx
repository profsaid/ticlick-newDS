import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import invoices from './fixtures/accounting__invoices.json';
import payments from './fixtures/accounting__payments.json';
import products from './fixtures/accounting__products.json';

export default { title: 'Pages/Admin/Accounting', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const TABS = [{ label: 'Invoices' }, { label: 'Payments' }, { label: 'Products' }];
const PAGES: Record<string, { f: unknown; add: string; exp: boolean }> = { Invoices: { f: invoices, add: 'Add Invoice', exp: true }, Payments: { f: payments, add: 'Add Payment', exp: true }, Products: { f: products, add: 'Add Product', exp: false } };
const Page = ({ tab: first }: { tab: string }) => {
  const [tab, setTab] = useState(first);
  return <ListPage route="accounting" tabs={<Tabs tabs={TABS} value={tab} onChange={setTab} />}><FixtureTable key={tab} fixture={PAGES[tab].f as TableFixture} add={PAGES[tab].add} exportBtn={PAGES[tab].exp} /></ListPage>;
};

/** `#accounting` — `pgAccounting`, Invoices tab. */
export const Invoices: Story = { render: () => <Page tab="Invoices" /> };
/** Payments tab. */
export const Payments: Story = { render: () => <Page tab="Payments" /> };
/** Products tab. */
export const Products: Story = { render: () => <Page tab="Products" /> };
