import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProposalView, SpCard, SpCompare, type ProposalData } from './ProposalView';
import { PROGRAMS, STUDENTS } from '../_shared/saData';

const programs = PROGRAMS.slice(0, 3);
const proposal: ProposalData = {
  by: 'Ahmed Mashaikh', title: "Engineering master's programs in Germany", validUntil: '30 Dec 2026', currency: 'Institution currency', rec: programs[0].id,
  intro: 'Hi Omar and family, as we discussed, here are 3 programs that fit your grades and budget. Tap “I’m interested” on any program, or ask me a question below.',
  sections: ['Fees and total cost', 'Entry & English requirements', 'Scholarships', 'Campus life & housing', 'Show Recognition'],
  notes: { [programs[1].id]: 'Strong industry links. Deadline is close, so let’s start the documents this week.' }, answers: {}, applied: {},
};

const meta = {
  title: 'Study Abroad/ProposalView',
  component: ProposalView,
  args: { proposal, programs, student: STUDENTS[0] },
  decorators: [(S) => <div style={{ width: 1100 }}><S /></div>],
  render: (a) => { const [tab, setTab] = useState(a.tab ?? 'programs'); const [diff, setDiff] = useState(!!a.diff); const [lang, setLang] = useState(a.lang ?? 'en'); const [open, setOpen] = useState<Record<string, boolean>>(a.open ?? {});
    return <ProposalView {...a} tab={tab} onTab={setTab} diff={diff} onDiff={setDiff} lang={lang} onLang={setLang} open={open} onView={(id) => setOpen({ ...open, [id]: !open[id] })} />; },
} satisfies Meta<typeof ProposalView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Programs: Story = {};
export const DetailsOpen: Story = { name: 'Program details open', args: { open: { [programs[0].id]: true } } };
export const AnsweredAndApplied: Story = { name: 'Answered and applied', args: { proposal: { ...proposal, answers: { [programs[0].id]: 'yes', [programs[1].id]: 'no' }, applied: { [programs[0].id]: true } } } };
export const Compare: Story = { args: { tab: 'compare' } };
export const CompareDifferenceOnly: Story = { name: 'Compare, difference only', args: { tab: 'compare', diff: true } };
export const Arabic: Story = { args: { lang: 'ar' } };
export const GeneralProposal: Story = { name: 'General proposal (no student)', args: { student: null } };
export const Expired: Story = { args: { expired: true } };

export const CardOnly: StoryObj<typeof SpCard> = { name: 'SpCard', render: () => <div style={{ width: 760 }}><SpCard program={programs[1]} proposal={proposal} student={STUDENTS[0]} /></div> };
export const CompareOnly: StoryObj<typeof SpCompare> = { name: 'SpCompare', render: () => <div style={{ width: 900 }}><SpCompare programs={programs} student={STUDENTS[0]} /></div> };
