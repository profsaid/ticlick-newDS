import type { Meta, StoryObj } from '@storybook/react';
import { NotificationSkeleton, PanelSkeleton, Skeleton } from './Skeleton';

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  args: { className: 'block h-3.5 w-[70%]' },
  argTypes: { className: { control: 'text' } },
  decorators: [(S) => <div className="w-80"><S /></div>],
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = { name: 'Line (table cell)' };
export const Block: Story = { args: { className: 'inline-block w-[18px] h-[18px]' }, name: 'Block (checkbox)' };
export const TwoLines: Story = {
  render: () => (
    <div>
      <Skeleton className="block h-3.5 w-[70%]" />
      <Skeleton className="block h-2.5 w-[40%] mt-1.5" />
    </div>
  ),
  name: 'Two lines (first column)',
};
export const Panel: Story = { render: () => <PanelSkeleton />, name: 'List · panel (lp-sk)' };
export const Notifications: Story = { render: () => <NotificationSkeleton />, name: 'List · notifications (ntf-sk)' };
