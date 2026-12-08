import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ResumeTab } from './ResumeTab';

const meta: Meta<typeof ResumeTab> = {
  title: 'Organisms/ResumeTab',
  component: ResumeTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ResumeTab>;

/** The CV page with the prototype's sample resume. */
export const Default: Story = {
  args: {
    initials: 'SG', name: 'Saeed Gamal', title: 'Senior Product Designer', contact: 'Cairo, Egypt | mail@gmail.com | +201234567890',
    sections: [
      { heading: 'Profile', body: <p>Based in Egypt, dedicated to designing intuitive digital products that simplify lives and enhance user satisfaction.</p> },
      { heading: 'Education', body: <div className="flex justify-between"><b className="font-medium text-grey-1000">Mansoura University - Computer Science</b><span className="text-grey-600">(3.4 GPA, Egypt, Jan 2010 - Mar 2015)</span></div> },
      { heading: 'Work Experience', body: <><div className="flex justify-between"><b className="font-medium text-grey-1000">Product Designer at Ticlick</b><span className="text-grey-600">(Jordan, Full-Time, Jan 2012 - May 2014)</span></div><p className="mt-1">Gathering and analyzing business requirements, supporting user research and designing interactive interfaces.</p></> },
      { heading: 'Skills', body: <><b className="font-medium text-grey-1000">Technical Skills</b><p>Business Analysis, User Research, Information Architecture, Interaction Design.</p><b className="font-medium text-grey-1000 block mt-2">Soft Skills</b><p>Empathy, Problem Solving, Team Work, Responsibility.</p></> },
    ],
  },
};
