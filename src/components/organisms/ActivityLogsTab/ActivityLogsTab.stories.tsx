import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ActivityLogsTab } from './ActivityLogsTab';

const meta: Meta<typeof ActivityLogsTab> = {
  title: 'Organisms/ActivityLogsTab',
  component: ActivityLogsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ActivityLogsTab>;

const P = ['Today', 'Earlier this week', 'Earlier this month', 'Older'];
/** The prototype's sample: nothing today, one change earlier this week. */
export const Default: Story = {
  args: {
    periods: [
      { title: P[0], entries: [], empty: true },
      { title: P[1], entries: [{ actor: 'Ahmad Al-Mashaikh', action: 'changed the status to Contacted', time: '20 Nov · 2:11 PM' }] },
      { title: P[2], entries: [] },
      { title: P[3], entries: [] },
    ],
  },
};
/** Lead profile wording. */
export const ForLead: Story = { args: { kind: 'lead', periods: [{ title: P[0], entries: [], empty: true }, { title: P[1], entries: [] }] } };
