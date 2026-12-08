import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { VisaInfoTab } from './VisaInfoTab';

const meta: Meta<typeof VisaInfoTab> = {
  title: 'Organisms/VisaInfoTab',
  component: VisaInfoTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof VisaInfoTab>;

/** Locked: the stage is not unlocked yet. */
export const Locked: Story = {};
/** Unlocked. */
export const Unlocked: Story = { args: { unlocked: true } };
