import type { Meta, StoryObj } from '@storybook/react';
import { ProgramCard } from './ProgramCard';
import { PROGRAM, SCHOOL, studentFor } from '../_shared/saData';

const tay = PROGRAM['tay-bsc-business-administration'];
const tum = PROGRAM['tum-msc-mechanical-engineering'];

const meta = {
  title: 'Study Abroad/ProgramCard',
  component: ProgramCard,
  args: { program: tay, school: SCHOOL.tay, variant: 'finder', showRec: true, inCatalog: true },
  argTypes: { variant: { control: 'inline-radio', options: ['finder', 'builder', 'school'] } },
  decorators: [(S) => <div style={{ width: 904 }}><S /></div>],
} satisfies Meta<typeof ProgramCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const MeetsRequirements: Story = { name: 'Meets requirements', args: { program: tum, school: SCHOOL.tum, student: studentFor('saeed') } };
export const CloseToRequirements: Story = { name: 'Close to requirements', args: { program: tum, school: SCHOOL.tum, student: studentFor('omar') } };
export const DoesNotMeetYet: Story = { name: "Doesn't meet yet", args: { program: tum, school: SCHOOL.tum, student: studentFor('karim') } };
export const SavedComparedAdded: Story = { name: 'Saved, compared and added', args: { saved: true, compared: true, added: true } };
export const NotInCatalog: Story = { name: 'Not in your catalog', args: { inCatalog: false } };
export const ThroughAggregator: Story = { name: 'Through aggregator', args: { program: tum, school: SCHOOL.tum, aggregator: 'Levntura' } };
export const SearchMatch: Story = { name: 'Search matched by field', args: { matchedBy: { query: 'munich', field: 'city', value: 'Munich' }, program: tum, school: SCHOOL.tum } };
export const ProposalBuilder: Story = { name: 'In the proposal builder (note)', args: { variant: 'builder', note: '', onNote: () => undefined, program: tum, school: SCHOOL.tum } };
export const NoTuition: Story = { name: 'No tuition and scholarship', args: { program: PROGRAM['rwth-msc-mechanical-engineering'], school: SCHOOL.rwth } };
