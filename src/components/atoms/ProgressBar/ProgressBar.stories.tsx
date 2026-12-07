import type { Meta, StoryObj } from '@storybook/react';
import { BarRow, ProgressBar, StepBars } from './ProgressBar';

const meta = {
  title: 'Atoms/Progress Bar',
  component: ProgressBar,
  args: { value: 45 },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    fillClassName: { control: 'text' },
    trackClassName: { control: 'text' },
  },
  decorators: [(S) => <div className="w-64"><S /></div>],
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { value: 0 } };
export const Full: Story = { args: { value: 100 } };
export const Green: Story = { args: { value: 60, fillClassName: 'bg-green-500', trackClassName: 'bg-green-100' }, name: 'Tone · green (payment)' };
export const Rows: Story = {
  render: () => (
    <div className="w-[420px] flex flex-col gap-2">
      <BarRow label="Upper Intermediate" value={140} max={140} color="var(--c-primary-1000)" />
      <BarRow label="Intermediate" value={101} max={140} color="var(--c-primary-700)" />
      <BarRow label="Advanced" value={36} max={140} color="var(--c-primary-500)" />
      <BarRow label="Lower Intermediate" value={25} max={140} color="var(--c-secondary-1000)" />
      <BarRow label="Beginner" value={4} max={140} color="var(--c-secondary-500)" />
    </div>
  ),
  name: 'Labelled rows (npBars)',
};
export const Steps: Story = {
  render: () => <div className="w-64"><StepBars total={5} done={3} color="var(--c-primary-1000)" /></div>,
  name: 'Step bars (kbc-bars)',
};
