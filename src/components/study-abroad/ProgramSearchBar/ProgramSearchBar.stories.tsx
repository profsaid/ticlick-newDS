import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProgramSearchBar } from './ProgramSearchBar';
import { SaFlag } from '../_shared/SaFlag';

const meta = {
  title: 'Study Abroad/ProgramSearchBar',
  component: ProgramSearchBar,
  args: { query: '' },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
  render: (a) => { const [q, setQ] = useState(a.query ?? ''); return <ProgramSearchBar {...a} query={q} onQueryChange={setQ} />; },
} satisfies Meta<typeof ProgramSearchBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithQuery: Story = { name: 'With search text', args: { query: 'engineering' } };
export const WithFiltersChosen: Story = {
  name: 'Filters chosen',
  args: {
    query: 'engineering',
    country: <span className="row g8"><SaFlag code="DE" size={20} />Germany</span>,
    level: "Master's",
    lead: 'Omar Hassan',
    type: 'Full-time',
  },
};
