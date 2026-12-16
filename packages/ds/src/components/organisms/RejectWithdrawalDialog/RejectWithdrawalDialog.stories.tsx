import type { Meta, StoryObj } from '@storybook/react';
import { RejectWithdrawalDialog } from './RejectWithdrawalDialog';

const meta: Meta<typeof RejectWithdrawalDialog> = {
  title: 'Organisms/RejectWithdrawalDialog',
  component: RejectWithdrawalDialog,
  args: { name: 'Omar Khaled', program: 'Travel in Turkey', request: { at: '21 Nov 2026', why: 'I got a job offer and cannot travel this summer.' }, inline: true, inlineHeight: 560 },
};
export default meta;
type Story = StoryObj<typeof RejectWithdrawalDialog>;

/** The dialog as it opens: empty Reason. */
export const Default: Story = {};
/** Without the request block (a request with no data). */
export const NoRequest: Story = { args: { request: null } };
