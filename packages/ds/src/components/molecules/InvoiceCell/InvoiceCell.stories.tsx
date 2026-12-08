import type { Meta, StoryObj } from '@storybook/react';
import { InvoiceCell } from './InvoiceCell';

const meta = {
  title: 'Molecules/InvoiceCell',
  component: InvoiceCell,
  args: { invoice: 'Unpaid', total: 1500, paid: 0, name: 'Hana Adel' },
  argTypes: {
    invoice: { control: 'select', options: ['', 'Paid', 'Partially Paid', 'Unpaid'] },
    total: { control: 'number' },
    paid: { control: 'number' },
    onAdd: { control: false },
  },
  decorators: [(S) => <div style={{ width: 180 }}><S /></div>],
} satisfies Meta<typeof InvoiceCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Unpaid: red amount, "+" adds a payment. */
export const Unpaid: Story = {};
/** Partly paid: orange "paid / total", "+" adds a payment. */
export const PartlyPaid: Story = { args: { invoice: 'Partially Paid', total: 2000, paid: 800 } };
/** Paid: green amount, no "+". */
export const Paid: Story = { args: { invoice: 'Paid', total: 1500, paid: 1500 } };
/** No invoice yet: only "+", which opens Create Invoice. */
export const NoInvoice: Story = { args: { invoice: '', total: 0, paid: 0 } };
