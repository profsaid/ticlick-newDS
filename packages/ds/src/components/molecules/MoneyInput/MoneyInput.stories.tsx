import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MoneyInput } from './MoneyInput';

const meta: Meta<typeof MoneyInput> = { title: 'Molecules/MoneyInput', component: MoneyInput };
export default meta;

const Demo = () => {
  const [value, setValue] = useState('150');
  const [currency, setCurrency] = useState('€');
  return <div className="w-72"><MoneyInput value={value} onChange={setValue} currency={currency} onCurrency={setCurrency} label="Application fee" /></div>;
};
export const Default: StoryObj<typeof MoneyInput> = { render: () => <Demo /> };
