import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TiaPanel, type TiaMessage } from './TiaPanel';
import { TiaStatus } from './TiaRing';
import { PROGRAMS, SCHOOL } from '../_shared/saData';

const prog = PROGRAMS.slice(0, 3);
const results = prog.map((p) => ({ name: p.name, school: SCHOOL[p.schoolId] }));
const withElig = prog.map((p, i) => ({ name: p.name, school: SCHOOL[p.schoolId], eligibility: { k: (['meets', 'close', 'no'] as const)[i], label: ['Meets requirements', 'Close', 'Not eligible'][i] } }));

const chat: TiaMessage[] = [
  { from: 'tia', state: 'success', label: 'Done', tone: 'ok', steps: ['Country: Germany', 'Level: Master’s'], text: 'I found 24 programs that fit. Here are the best matches.', results, total: 24, chips: ['Refine budget', 'Start over'] },
];

const meta = {
  title: 'Study Abroad/TiaPanel',
  component: TiaPanel,
  args: { inline: true },
  decorators: [(S) => <div style={{ width: 396, height: 765, position: 'relative' }}><S /></div>],
  render: (a) => { const [v, setV] = useState(a.input ?? ''); return <TiaPanel {...a} input={v} onInput={setV} />; },
} satisfies Meta<typeof TiaPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Welcome: Story = {};
export const Conversation: Story = { args: { messages: [{ from: 'user', lines: ['Master’s in engineering', 'Germany'] }, ...chat] } };
export const WithEligibility: Story = { name: 'Results with eligibility', args: { messages: [{ from: 'tia', state: 'success', label: 'Done', tone: 'ok', results: withElig, total: 3 }] } };
export const Thinking: Story = { args: { busy: true, messages: [{ from: 'user', lines: ['Germany'] }, { from: 'tia', state: 'thinking', label: 'Thinking...', tone: 'busy' }] } };
export const Waiting: Story = { name: 'Waiting for answer', args: { messages: [{ from: 'tia', state: 'waiting', label: 'Waiting for you', tone: 'warn', text: 'Which level of study?', chips: ['Bachelor’s', 'Master’s', 'PhD'] }] } };
export const StatusStates: Story = {
  name: 'Status states',
  render: () => <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}><TiaStatus state="thinking" label="Thinking..." tone="busy" /><TiaStatus state="typing" label="Typing" /><TiaStatus state="doing" label="Searching" tone="busy" dots /><TiaStatus state="waiting" label="Waiting for you" tone="warn" /><TiaStatus state="success" label="Done" tone="ok" /></div>,
};
