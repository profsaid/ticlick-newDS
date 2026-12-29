import type { Meta, StoryObj } from '@storybook/react';
import { sampleInvoices } from '@/utils/ledger.sample';
import { LedgerPaymentDrawer } from './LedgerPaymentDrawer';
import { VoidInvoiceDialog } from './VoidInvoiceDialog';
import { InvoicesDoneDialog } from './InvoicesDoneDialog';

const meta: Meta = { title: 'Organisms/InvoiceDialogs' };
export default meta;
const inv = sampleInvoices();
export const AddPayment: StoryObj = { render: () => <LedgerPaymentDrawer name="Omar Khaled" invoices={[inv[0]]} inline inlineHeight={720} /> };
export const EditPayment: StoryObj = { render: () => <LedgerPaymentDrawer name="Omar Khaled" invoices={[inv[0]]} payment={inv[0].payments[0]} inline inlineHeight={720} /> };
export const VoidInvoice: StoryObj = { render: () => <VoidInvoiceDialog name="Omar Khaled" invoice={inv[0]} inline inlineHeight={640} /> };
export const AllSettled: StoryObj = { render: () => <InvoicesDoneDialog name="Omar Khaled" program="Summer Work and Travel" paid={1} voided={1} inline /> };
