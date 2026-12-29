import type { Meta, StoryObj } from '@storybook/react';
import { CommissionLog } from './CommissionLog';

const meta: Meta<typeof CommissionLog> = { title: 'Organisms/CommissionLog', component: CommissionLog, decorators: [(S) => <div className="w-[420px] bg-white p-4"><S /></div>] };
export default meta;

export const Default: StoryObj<typeof CommissionLog> = {
  args: {
    summary: <span className="text-grey-1000 font-medium">1 of 3 paid</span>,
    invoices: [
      { no: 'INV-1440-1', year: 1, status: 'Partly paid', amount: '€1,000', due: '6 Jan 2027', left: '€600', payments: [{ amount: '€400', meta: '7 Dec 2026 · Bank transfer' }] },
      { no: 'INV-1440-2', year: 2, status: 'Unpaid', amount: '€600', due: '6 Jan 2028', payments: [] },
      { no: 'INV-1440-3', year: 3, status: 'Voided', amount: '€600', due: '6 Jan 2029', voided: 'Voided · Student left the university · 7 Dec 2026', payments: [] },
    ],
  },
};
