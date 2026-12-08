import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { UniversityApplicationsTab } from './UniversityApplicationsTab';

const meta: Meta<typeof UniversityApplicationsTab> = {
  title: 'Organisms/UniversityApplicationsTab',
  component: UniversityApplicationsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof UniversityApplicationsTab>;

/** The student's school applications. */
export const Default: Story = {
  args: {
    rows: [
      { id: 'SS00', school: 'Technical University of Munich', city: 'Munich', major: 'MSc Mechanical Engineering', intake: 'Sep 2027', status: 'Offer accepted', submitted: '21 Nov 2026' },
      { id: 'SS10', school: 'University of Leeds', city: 'Leeds', major: 'BSc Computer Science', intake: 'Feb 2027', status: 'Preparing', submitted: '22 Nov 2026' },
      { id: 'SS20', school: 'Budapest University of Technology', city: 'Budapest', major: 'MBA', intake: 'Oct 2027', status: 'Submitted', submitted: '23 Nov 2026' },
    ],
  },
};
/** No school applications yet. */
export const Empty: Story = { args: { rows: [] } };
