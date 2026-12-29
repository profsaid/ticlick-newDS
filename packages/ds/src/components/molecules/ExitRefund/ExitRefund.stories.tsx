import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ExitRefund, type ExitRefundChoice } from './ExitRefund';

const meta: Meta<typeof ExitRefund> = { title: 'Molecules/ExitRefund', component: ExitRefund };
export default meta;
export const Default: StoryObj<typeof ExitRefund> = {
  render: function Story() {
    const [v, set] = useState<ExitRefundChoice | null>(null);
    return <ExitRefund paid="$950.00" invoices={[{ no: '#INV-26-0880', paid: '$950.00' }]} value={v} onChange={set} />;
  },
};
