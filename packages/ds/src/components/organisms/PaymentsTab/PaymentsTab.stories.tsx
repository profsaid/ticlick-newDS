import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { PaymentsTab } from './PaymentsTab';

const meta: Meta<typeof PaymentsTab> = {
  title: 'Organisms/PaymentsTab',
  component: PaymentsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof PaymentsTab>;

const INV = [
  { id: 'i1', invoice: '#INV-26-0030', created: '02 Nov 2026', product: 'WT USA', amount: '2878.00', balance: '2678.00', status: 'Partially Paid' },
  { id: 'i2', invoice: '#INV-26-0026', created: '22 Oct 2026', product: 'English in UK', amount: '200.00', balance: '9.00', status: 'Partially Paid' },
  { id: 'i3', invoice: '#INV-26-0020', created: '11 May 2026', product: 'Camp Counselor', amount: '790.00', balance: '790.00', status: 'Open' },
  { id: 'i4', invoice: '#INV-25-0008', created: '08 Sep 2025', product: 'Camp Counselor', amount: '890.00', balance: '0.00', status: 'Paid' },
];
/** Invoices. */
export const Invoices: Story = { args: { tab: 'Invoices', invoices: INV } };
/** Payments: none recorded. */
export const PaymentsEmpty: Story = { args: { tab: 'Payments', invoices: INV } };
