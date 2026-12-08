import type { Meta, StoryObj } from '@storybook/react';
import { AddPaymentDrawer } from './AddPaymentDrawer';

const meta = {
  title: 'Organisms/AddPaymentDrawer',
  component: AddPaymentDrawer,
  parameters: { layout: 'fullscreen' },
  args: { name: 'Lina Mostafa', total: 2878, paid: 1200, today: '2026-12-07', motion: 'none', inline: true, inlineHeight: 982 },
  argTypes: {
    name: { control: 'text' },
    total: { control: 'number' },
    paid: { control: 'number' },
    today: { control: 'text' },
    error: { control: 'text' },
    values: { control: 'object' },
    motion: { control: 'select', options: ['auto', 'none'] },
    inline: { control: 'boolean' },
    onSave: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof AddPaymentDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Amount starts at what is left; Bank transfer; today. */
export const Default: Story = {};
/** A part payment with another method and a note. */
export const PartPayment: Story = { args: { values: { amount: '500', method: 'Cash', note: 'second installment' } } };
/** Amount cleared and Save pressed. */
export const AmountMissing: Story = { args: { values: { amount: '' }, error: 'Enter an amount above $0' } };
/** Amount above what is left. */
export const AmountTooHigh: Story = { args: { values: { amount: '2000' }, error: 'The amount is more than the $1,678 remaining' } };
/** Nothing paid yet. */
export const Unpaid: Story = { args: { name: 'Youssef Gaber', paid: 0 } };
