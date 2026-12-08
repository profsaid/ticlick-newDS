import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { GlobalSearch, type SearchResult } from './GlobalSearch';
import { PROGRAM, SCHOOL, STUDENT } from '../_shared/saData';

const results: SearchResult[] = [
  { k: 'School', label: SCHOOL.tum.name, sub: 'Munich, Germany', school: SCHOOL.tum },
  { k: 'Program', label: PROGRAM['tum-msc-mechanical-engineering'].name, sub: SCHOOL.tum.name, school: SCHOOL.tum },
  { k: 'Participant', label: STUDENT.saeed.name, sub: 'LD3876176 · Study Abroad' },
];

const meta = {
  title: 'Study Abroad/GlobalSearch',
  component: GlobalSearch,
  args: { value: '', results: [], open: false },
  decorators: [(S) => <div style={{ width: 374, height: 340 }}><S /></div>],
  render: (a) => { const [v, setV] = useState(a.value); const [o, setO] = useState(a.open); return <GlobalSearch {...a} value={v} onChange={setV} open={o} onOpenChange={setO} />; },
} satisfies Meta<typeof GlobalSearch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithResults: Story = { name: 'With results', args: { value: 'tum', open: true, results } };
export const NoResults: Story = { name: 'No results', args: { value: 'zzz', open: true, results: [] } };
