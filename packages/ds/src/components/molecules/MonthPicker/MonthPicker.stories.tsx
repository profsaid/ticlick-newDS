import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MonthPicker } from './MonthPicker';

const meta: Meta<typeof MonthPicker> = { title: 'Molecules/MonthPicker', component: MonthPicker };
export default meta;
type Story = StoryObj<typeof MonthPicker>;

function Demo({ error }: { error?: string }) {
  const [v, set] = useState('');
  return <div className="w-[360px]"><MonthPicker value={v} onChange={set} current="Feb 2027" error={error} /></div>;
}
export const Default: Story = { render: () => <Demo /> };
export const Error: Story = { render: () => <Demo error="Pick the month and year" /> };
