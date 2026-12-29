import type { Meta, StoryObj } from '@storybook/react';
import { sampleInvoices } from '@/utils/ledger.sample';
import { RefundDrawer } from './RefundDrawer';

const meta: Meta<typeof RefundDrawer> = { title: 'Organisms/RefundDrawer', component: RefundDrawer, args: { name: 'Omar Khaled', program: 'Summer Work and Travel', inline: true, inlineHeight: 800 } };
export default meta;
type S = StoryObj<typeof RefundDrawer>;
export const Default: S = { args: { invoices: sampleInvoices() } };
export const OnePayment: S = { args: { invoices: sampleInvoices(), only: '#PY-26-1380' } };
export const NothingPaid: S = { args: { invoices: [] } };
export const CannotRefund: S = { args: { invoices: sampleInvoices(), canRefund: false } };
