import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { APPLICATION_STATUS_ITEMS } from './ApplicationStatusCell';
import { ApplicationHead } from './ApplicationHead';
import type { ApplicationHeadProps } from './ApplicationHead';

function MenuOpenDemo(args: ApplicationHeadProps) {
  return <div style={{ width: 520 }}><div className="flex items-center"><h2 className="text-xl font-medium text-grey-1000">Application</h2><ApplicationHead {...args} /></div><div className="mt-1" style={{ width: 291, marginLeft: 150 }}><DropdownMenu items={APPLICATION_STATUS_ITEMS} className="app-st" current={args.status} field="application status" /></div></div>;
}

const meta = {
  title: 'Molecules/ApplicationHead',
  component: ApplicationHead,
  args: { percent: 9, code: 'APP-2611000', status: 'In progress', open: false },
  argTypes: {
    percent: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    code: { control: 'text' },
    status: { control: 'select', options: APPLICATION_STATUS_ITEMS.map((x) => x.label) },
    open: { control: 'boolean' },
  },
  decorators: [(S, ctx) => (ctx.parameters.bare ? <S /> : <div className="flex items-center" style={{ width: 520 }}><h2 className="text-xl font-medium text-grey-1000">Application</h2><S /></div>)],
} satisfies Meta<typeof ApplicationHead>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Application (9%) · APP-2611000 · [In progress ▾]" — the part after the title. */
export const InProgress: Story = {};
export const WaitingScreening: Story = { args: { percent: 0, code: 'APP-2611001', status: 'Waiting screening' } };
export const UnderReview: Story = { args: { percent: 64, code: 'APP-2611003', status: 'Under review' } };
export const Returned: Story = { args: { percent: 82, code: 'APP-2611007', status: 'Returned' } };
export const SentByPartner: Story = { args: { percent: 91, code: 'APP-2611015', status: 'Approved by partner' } };
export const Approved: Story = { args: { percent: 100, code: 'APP-2611021', status: 'Approved' } };
/** Menu open: the pill has the purple halo; the menu (`DropdownMenu`, search + tick) lists the 6 statuses, anchored under the pill. */
export const MenuOpen: Story = {
  args: { open: true },
  parameters: { bare: true },
  render: (args) => <MenuOpenDemo {...args} />,
};
