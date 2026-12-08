import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { EMPTY_FINDER_FILTERS, FinderFilterPanel, type FinderFilterValues } from './FinderFilterPanel';

const counts = { 'intakes:Jan 2027': 12, 'intakes:May 2027': 7, 'intakes:Sep 2027': 48, 'intakes:Jan 2028': 9, 'eng:IELTS 6.0 or lower': 20, 'eng:IELTS 6.5': 31, 'eng:IELTS 7.0 or higher': 14 };

const meta = {
  title: 'Study Abroad/FinderFilterPanel',
  component: FinderFilterPanel,
  args: { value: EMPTY_FINDER_FILTERS, counts },
  decorators: [(S) => <div style={{ width: 280 }}><S /></div>],
  render: (a) => { const [v, setV] = useState<FinderFilterValues>(a.value); return <FinderFilterPanel {...a} value={v} onChange={(p) => setV({ ...v, ...p })} onReset={() => setV(EMPTY_FINDER_FILTERS)} />; },
} satisfies Meta<typeof FinderFilterPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const StudentSelected: Story = { name: 'Student selected', args: { value: { ...EMPTY_FINDER_FILTERS, lead: 'omar', gpa: '3.4', score: '6.5', nationality: 'Egypt' } } };
export const FiltersApplied: Story = { name: 'Filters applied', args: { value: { ...EMPTY_FINDER_FILTERS, maxEGP: 800000, intakes: ['Sep 2027'], eng: ['IELTS 6.5'] } } };
export const AllSectionsOpen: Story = { name: 'All sections open', args: { initialOpen: { course: true, inst: true, feat: true } } };
export const GpaError: Story = { name: 'GPA out of range', args: { value: { ...EMPTY_FINDER_FILTERS, gpa: '5.2' } } };
