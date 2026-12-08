import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { RangeSlider } from './RangeSlider';
import { convert, egpShort } from '../_shared/saData';

const fmt = (v: number) => (v >= 2500000 ? 'Any' : v === 0 ? 'EGP 0' : egpShort(v) + ' (€ ' + Math.round(convert(v, 'EGP', 'EUR') / 1000) + 'k)');

const meta = {
  title: 'Study Abroad/RangeSlider',
  component: RangeSlider,
  args: { label: 'Tuition / year · in EGP', min: 0, max: 2500000, step: 50000, value: 2500000, format: fmt },
  decorators: [(S) => <div style={{ width: 246 }}><S /></div>],
  render: (a) => { const [v, setV] = useState(a.value); return <RangeSlider {...a} value={v} onChange={setV} />; },
} satisfies Meta<typeof RangeSlider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Any: Story = {};
export const BudgetSet: Story = { name: 'Budget set', args: { value: 800000 } };
export const Zero: Story = { args: { value: 0 } };
