import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { PlacementsTab } from './PlacementsTab';

const meta: Meta<typeof PlacementsTab> = {
  title: 'Organisms/PlacementsTab',
  component: PlacementsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof PlacementsTab>;

/** No placements yet (the only state in the prototype). */
export const Empty: Story = {};
