import type { Meta, StoryObj } from '@storybook/react';
import { APP_STATUS_COLORS, ProgressRing } from './ProgressRing';

const meta = {
  title: 'Atoms/Progress Ring',
  component: ProgressRing,
  args: { percent: 45 },
  argTypes: {
    percent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    color: { control: 'text' },
  },
} satisfies Meta<typeof ProgressRing>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Zero: Story = { args: { percent: 0 }, name: '0 %' };
export const Partial: Story = { name: 'Partial (45 %)' };
export const Full: Story = { args: { percent: 100 }, name: '100 %' };
export const StatusColours: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {Object.entries(APP_STATUS_COLORS).map(([s, c], i) => (
        <div key={s} className="flex items-center gap-2 text-sm text-grey-900"><ProgressRing percent={(i + 1) * 12} color={c} />{s}</div>
      ))}
    </div>
  ),
  name: 'Status colours',
};
