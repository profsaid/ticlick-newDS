import type { Meta, StoryObj } from '@storybook/react';
import { RequirementsCard } from './RequirementsCard';
import { costBreakdown, PROGRAM } from '../_shared/saData';

const p = PROGRAM['tum-msc-mechanical-engineering'];
const meta = {
  title: 'Study Abroad/RequirementsCard',
  component: RequirementsCard,
  args: { program: p, firstYearCost: costBreakdown(p).total },
  decorators: [(S) => <div style={{ width: 400 }}><S /></div>],
} satisfies Meta<typeof RequirementsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoOpenIntake: Story = { name: 'No open intake', args: { program: { ...p, intakes: [{ label: 'Oct 2026', opens: '2026-02-01', deadline: '2026-05-31' }] } } };
