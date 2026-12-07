import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { NumStepper } from './NumStepper';

const meta = {
  title: 'Study Abroad/NumStepper',
  component: NumStepper,
  args: { label: 'Study gap (years)', value: 0, min: 0, max: 10, tip: 'Years since last study. Hides programs that don\'t accept this gap.' },
  decorators: [(S) => <div style={{ width: 246 }}><S /></div>],
  render: (a) => { const [v, setV] = useState(a.value); return <NumStepper {...a} value={v} onChange={setV} />; },
} satisfies Meta<typeof NumStepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithValue: Story = { name: 'With a value', args: { value: 3 } };
export const AtMaximum: Story = { name: 'At maximum (+ disabled)', args: { value: 10 } };
export const NoTip: Story = { name: 'Without info tip', args: { tip: undefined, label: 'Backlog (failed courses)', max: 15 } };
