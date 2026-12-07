import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TiaModal } from './TiaModal';

const meta = {
  title: 'Study Abroad/TiaModal',
  component: TiaModal,
  args: { inline: true, value: '' },
  render: (a) => { const [v, setV] = useState(a.value); return <TiaModal {...a} value={v} onChange={setV} />; },
} satisfies Meta<typeof TiaModal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Understood: Story = { args: { value: "Master's in engineering in Germany, budget 600k EGP a year, IELTS 6, wants a scholarship", chips: ['Germany', "Master's", 'Engineering', 'Tuition ≤ EGP 600k', 'IELTS 6.0 or lower', 'Scholarship available'] } };
