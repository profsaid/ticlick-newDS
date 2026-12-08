import type { Meta, StoryObj } from '@storybook/react';
import { CreateInvoiceDrawer } from './CreateInvoiceDrawer';

const ITEMS = [{ n: 'Program fee', q: '1', a: '2500' }, { n: 'Visa support', q: '2', a: '189' }];

const meta = {
  title: 'Organisms/CreateInvoiceDrawer',
  component: CreateInvoiceDrawer,
  parameters: { layout: 'fullscreen' },
  args: { customer: { name: 'Omar Khaled', email: 'omar.khaled@mail.com' }, today: '2026-12-07', due: '2027-01-06', motion: 'none', inline: true, inlineHeight: 982 },
  argTypes: {
    customer: { control: 'object' },
    today: { control: 'text' },
    due: { control: 'text' },
    values: { control: 'object' },
    errors: { control: 'object' },
    motion: { control: 'select', options: ['auto', 'none'] },
    inline: { control: 'boolean' },
    onConfirm: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof CreateInvoiceDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** New invoice: today, due in 30 days, no products. */
export const Empty: Story = {};
/** Two products: sub total, discount and total update as you type. */
export const WithProducts: Story = { args: { values: { items: ITEMS } } };
/** Discount in percent. */
export const DiscountPercent: Story = { args: { values: { items: ITEMS, discount: '10', discountType: '%' } } };
/** Discount as a dollar amount, and "Send an email" ticked. */
export const DiscountAmountAndEmail: Story = { args: { values: { items: ITEMS, discount: '150', discountType: '$', email: true } } };
/** A customer without an e-mail. */
export const NoEmail: Story = { args: { customer: { name: 'Youssef Gaber' }, values: { items: ITEMS } } };
/** Confirm pressed with no products. */
export const NoProductsError: Story = { args: { errors: { items: 'Add at least one product.' } } };
/** Confirm pressed with an unfinished row: red row fields and the message. */
export const RowErrors: Story = { args: { values: { items: [{ n: '', q: '1', a: '' }] }, errors: { n0: 1, a0: 1, items: 'Fill the item name, a quantity of 1 or more and an amount for every product.' } } };
/** Due date before the invoice date. */
export const DateError: Story = { args: { values: { items: ITEMS, dueDate: '2026-12-01' }, errors: { due: 'The due date is before the invoice date.' } } };
