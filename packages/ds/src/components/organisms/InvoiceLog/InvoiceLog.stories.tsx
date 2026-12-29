import type { Meta, StoryObj } from '@storybook/react';
import { sampleInvoices } from '@/utils/ledger.sample';
import { InvoiceLog } from './InvoiceLog';

const meta: Meta<typeof InvoiceLog> = { title: 'Organisms/InvoiceLog', component: InvoiceLog };
export default meta;
type S = StoryObj<typeof InvoiceLog>;
export const Default: S = { args: { invoices: sampleInvoices() } };
