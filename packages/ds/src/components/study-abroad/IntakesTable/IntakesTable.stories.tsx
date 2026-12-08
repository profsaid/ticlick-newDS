import type { Meta, StoryObj } from '@storybook/react';
import { IntakesTable } from './IntakesTable';
import { PROGRAM } from '../_shared/saData';

const meta = {
  title: 'Study Abroad/IntakesTable',
  component: IntakesTable,
  args: { intakes: PROGRAM['tum-msc-mechanical-engineering'].intakes },
  decorators: [(S) => <div style={{ width: 750 }}><S /></div>],
} satisfies Meta<typeof IntakesTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OpenSoonAndClosed: Story = { name: 'Open, soon and closed' };
export const OneIntake: Story = { name: 'One intake', args: { intakes: PROGRAM['sorb-msc-computer-science'].intakes } };
