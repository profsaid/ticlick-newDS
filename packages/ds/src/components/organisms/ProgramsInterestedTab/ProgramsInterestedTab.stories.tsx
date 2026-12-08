import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ProgramsInterestedTab } from './ProgramsInterestedTab';

const meta: Meta<typeof ProgramsInterestedTab> = {
  title: 'Organisms/ProgramsInterestedTab',
  component: ProgramsInterestedTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ProgramsInterestedTab>;

const PROGS = [
  { id: 'p1', name: 'Travel in Turkey', status: 'Active', start: '01 Jun 2027', end: '30 Sep 2027', stages: '5', responses: 12, enrolled: true },
  { id: 'p2', name: 'Engineering in Germany', status: 'Draft', start: '—', end: '—', stages: '3', responses: 0 },
];
/** Interested programs; an enrolled one cannot be removed. */
export const Programs: Story = { args: { kind: 'programs', first: 'Omar', rows: PROGS } };
/** No interested programs. */
export const ProgramsEmpty: Story = { args: { kind: 'programs', first: 'Omar', rows: [] } };
/** Interested majors. */
export const Majors: Story = { args: { kind: 'majors', first: 'Omar', rows: [{ id: 'm1', name: 'MSc Mechanical Engineering', school: 'University of Bonn', country: 'Germany', level: 'Master', intake: 'Feb 2027' }, { id: 'm2', name: 'BSc Computer Science', school: 'Humboldt University of Berlin', country: 'Germany', level: 'Bachelor', intake: 'Oct 2027' }] } };
/** No interested majors. */
export const MajorsEmpty: Story = { args: { kind: 'majors', first: 'Omar', rows: [] } };
/** The prototype's lead L0: one program, enrolled. */
export const ProgramsOneEnrolled: Story = { args: { kind: 'programs', first: 'Omar', rows: [{ id: 'p1', name: 'Travel in Turkey', code: '#PRG-2610', status: 'Active', start: '01 Dec 2026', end: '01 Apr 2027', stages: '4', responses: 4, enrolled: true }] } };
