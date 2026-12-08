import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { FlightInfoTab } from './FlightInfoTab';

const meta: Meta<typeof FlightInfoTab> = {
  title: 'Organisms/FlightInfoTab',
  component: FlightInfoTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof FlightInfoTab>;

/** No flight added (the only state in the prototype). */
export const Empty: Story = {};
