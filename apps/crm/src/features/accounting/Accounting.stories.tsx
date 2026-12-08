import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Accounting';

export default { title: 'Pages/Admin/Accounting', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#accounting` — `pgAccounting`, Invoices tab. */
export const Invoices: Story = { render: () => <P.Invoices /> };
/** Payments tab. */
export const Payments: Story = { render: () => <P.Payments /> };
/** Products tab. */
export const Products: Story = { render: () => <P.Products /> };
