import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { APPLICATION_STATUS_ITEMS, ApplicationStatusCell } from './ApplicationStatusCell';

const meta = {
  title: 'Molecules/ApplicationStatusCell',
  component: ApplicationStatusCell,
  args: { status: 'In progress', percent: 45, open: false },
  argTypes: {
    status: { control: 'select', options: APPLICATION_STATUS_ITEMS.map((x) => x.label) },
    percent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    open: { control: 'boolean' },
  },
  decorators: [(S) => <div style={{ width: 230 }}><S /></div>],
} satisfies Meta<typeof ApplicationStatusCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** In progress, 45 % answered. */
export const InProgress: Story = {};
export const WaitingScreening: Story = { args: { status: 'Waiting screening', percent: 0 } };
export const UnderReview: Story = { args: { status: 'Under review', percent: 64 } };
export const Returned: Story = { args: { status: 'Returned', percent: 82 } };
export const SentByPartner: Story = { args: { status: 'Approved by partner', percent: 91 } };
export const Approved: Story = { args: { status: 'Approved', percent: 100 } };
/** Nothing answered yet. */
export const ZeroPercent: Story = { args: { percent: 0 } };
/** Menu open: all 6 statuses, the current one ticked. The menu is `DropdownMenu`. */
export const MenuOpen: Story = {
  args: { open: true },
  render: (args) => (
    <div className="flex flex-col gap-1" style={{ width: 291 }}>
      <ApplicationStatusCell {...args} />
      <DropdownMenu items={APPLICATION_STATUS_ITEMS} className="app-st" current={args.status} field="application status" />
    </div>
  ),
};
