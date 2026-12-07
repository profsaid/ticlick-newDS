import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AddSchoolMenu } from './AddSchoolMenu';

const meta = {
  title: 'Study Abroad/AddSchoolMenu',
  component: AddSchoolMenu,
  args: { label: 'Add School', open: false },
  decorators: [(S) => <div style={{ width: 280, height: 200 }}><S /></div>],
  render: (a) => { const [o, setO] = useState(a.open); return <AddSchoolMenu {...a} open={o} onToggle={() => setO(!o)} onPick={() => setO(false)} />; },
} satisfies Meta<typeof AddSchoolMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { open: true } };
export const AddProgramLabel: Story = { name: 'Label "Add Program"', args: { label: 'Add Program' } };
