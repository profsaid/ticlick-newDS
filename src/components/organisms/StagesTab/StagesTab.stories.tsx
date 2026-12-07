import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { StagesTab } from './StagesTab';

const meta: Meta<typeof StagesTab> = {
  title: 'Organisms/StagesTab',
  component: StagesTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof StagesTab>;

/** No stages yet (the only state in the prototype). */
export const Empty: Story = {};
