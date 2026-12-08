import type { Meta, StoryObj } from '@storybook/react';
import { CompareTable } from './CompareTable';
import { PROGRAM, studentFor } from '../_shared/saData';

const three = ['tay-bsc-business-administration', 'asu-msc-computer-science', 'tum-msc-mechanical-engineering'].map((id) => PROGRAM[id]);

const meta = {
  title: 'Study Abroad/CompareTable',
  component: CompareTable,
  args: { programs: three.slice(0, 2) },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof CompareTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TwoPrograms: Story = { name: 'Two programs' };
export const ThreePrograms: Story = { name: 'Three programs', args: { programs: three } };
export const WithEligibilityRow: Story = { name: 'With eligibility row', args: { student: studentFor('saeed') } };
export const OnlyDifferences: Story = { name: 'Only differences', args: { onlyDifferences: true } };
