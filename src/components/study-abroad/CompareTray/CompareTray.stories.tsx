import type { Meta, StoryObj } from '@storybook/react';
import { CompareTray } from './CompareTray';
import { PROGRAM, SCHOOL } from '../_shared/saData';

const p = PROGRAM['tay-bsc-business-administration'];
const first = { name: p.name, school: SCHOOL.tay };

const meta = {
  title: 'Study Abroad/CompareTray',
  component: CompareTray,
  args: { kind: 'compare', count: 2, first },
  argTypes: { kind: { control: 'inline-radio', options: ['proposal', 'compare'] } },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof CompareTray>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Compare: Story = {};
export const CompareOneProgram: Story = { name: 'Compare, one program (button disabled)', args: { count: 1 } };
export const Proposal: Story = { args: { kind: 'proposal', count: 3 } };
export const ProposalToStudent: Story = { name: 'Proposal to a student', args: { kind: 'proposal', count: 3, leadName: 'Omar Hassan' } };
export const ProposalOneProgram: Story = { name: 'Proposal, one program', args: { kind: 'proposal', count: 1 } };
