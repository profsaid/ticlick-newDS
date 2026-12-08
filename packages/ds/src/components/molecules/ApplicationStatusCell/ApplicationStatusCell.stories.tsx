import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { APPLICATION_STATUSES, ApplicationStatusCell } from './ApplicationStatusCell';

const meta = {
  title: 'Molecules/ApplicationStatusCell',
  component: ApplicationStatusCell,
  args: { status: 'In progress', percent: 45, open: false },
  argTypes: {
    status: { control: 'select', options: APPLICATION_STATUSES },
    percent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    open: { control: 'boolean' },
  },
  decorators: [(S) => <div style={{ width: 230 }}><S /></div>],
} satisfies Meta<typeof ApplicationStatusCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** In progress, 45 % answered. */
export const InProgress: Story = {};
export const UnderReview: Story = { args: { status: 'Under Review', percent: 64 } };
export const Return: Story = { args: { status: 'Return', percent: 82 } };
export const SubmitToPartner: Story = { args: { status: 'Submit to partner', percent: 100 } };
export const PendingApproval: Story = { args: { status: 'Pending approval', percent: 91 } };
export const Approve: Story = { args: { status: 'Approve', percent: 100 } };
export const Withdraw: Story = { args: { status: 'Withdraw', percent: 27 } };
export const Archive: Story = { args: { status: 'Archive', percent: 9 } };
/** Nothing answered yet. */
export const ZeroPercent: Story = { args: { percent: 0 } };
/** Menu open: all 8 statuses, the current one ticked. The menu is `DropdownMenu`. */
export const MenuOpen: Story = {
  args: { open: true },
  render: (args) => (
    <div className="flex flex-col gap-1" style={{ width: 291 }}>
      <ApplicationStatusCell {...args} />
      <DropdownMenu items={[...APPLICATION_STATUSES]} current={args.status} field="application status" />
    </div>
  ),
};
