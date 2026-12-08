import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProposalBuilderForm, type ProposalDraft } from './ProposalBuilderForm';
import { PROGRAMS, STUDENTS } from '../_shared/saData';

const programs = PROGRAMS.slice(0, 2);
const draft: ProposalDraft = { title: "Engineering master's programs in Germany", intro: '', rec: null, sections: ['Fees and total cost', 'Entry & English requirements', 'Show Recognition'], currency: 'Institution currency', expires: 30, notes: {} };

const meta = {
  title: 'Study Abroad/ProposalBuilderForm',
  component: ProposalBuilderForm,
  args: { draft, programs, validUntil: '30 Dec 2026' },
  decorators: [(S) => <div style={{ width: 1180 }}><S /></div>],
  render: (a) => { const [d, setD] = useState<ProposalDraft>(a.draft); return <ProposalBuilderForm {...a} draft={d} onChange={(p) => setD({ ...d, ...p })} />; },
} satisfies Meta<typeof ProposalBuilderForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ForStudent: Story = { name: 'For a student, one recommended', args: { draft: { ...draft, studentName: 'Omar Hassan', rec: programs[0].id }, student: STUDENTS[0] } };
export const TitleError: Story = { name: 'Title missing', args: { draft: { ...draft, title: '' }, titleError: 'Add a title for the proposal.', titlePlaceholder: 'e.g. Engineering master\'s programs in Germany' } };
export const NoPrograms: Story = { name: 'No programs', args: { programs: [] } };
