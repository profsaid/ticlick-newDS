import type { Meta, StoryObj } from '@storybook/react';
import { StatBars } from './StatBars';
import { schoolStats } from '../_shared/saData';

const st = schoolStats('tum');
const meta = {
  title: 'Study Abroad/StatBars',
  component: StatBars,
  args: { title: 'Top Disciplines', items: st.fields },
  decorators: [(S) => <div style={{ width: 400 }}><S /></div>],
} satisfies Meta<typeof StatBars>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TopDisciplines: Story = { name: 'Top Disciplines' };
export const ProgramLevels: Story = { name: 'Program Levels', args: { title: 'Program Levels', items: st.levels } };
export const Empty: Story = { args: { items: [] } };
