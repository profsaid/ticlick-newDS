import type { Meta, StoryObj } from '@storybook/react';
import { WithdrawalBanner } from './WithdrawalBanner';

const meta: Meta<typeof WithdrawalBanner> = {
  title: 'Molecules/WithdrawalBanner',
  component: WithdrawalBanner,
  args: { at: '21 Nov 2026', why: 'My family can’t cover the program fees.' },
  argTypes: { onAccept: { action: 'accept' }, onReject: { action: 'reject' } },
};
export default meta;
type Story = StoryObj<typeof WithdrawalBanner>;

/** Full profile: top of the header card, buttons on the right. */
export const FullProfile: Story = { decorators: [(S) => <div style={{ width: 1100 }}><S /></div>] };
/** Side profile: under the header card, buttons on their own row. */
export const SideProfile: Story = { args: { side: true }, decorators: [(S) => <div className="pv-drawer" style={{ width: 480 }}><S /></div>] };
