import type { Meta, StoryObj } from '@storybook/react';
import { QTYPES, QuestionCard } from './QuestionCard';

const TYPES = [...QTYPES.map((t) => t[0]), 'Countries Multi-select'];
const meta = {
  title: 'Molecules/QuestionCard',
  component: QuestionCard,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { title: 'Which languages do you speak?', type: 'Short Answer', selected: false, required: false },
  argTypes: {
    type: { control: 'select', options: TYPES }, kind: { control: 'select', options: ['question', 'core'] },
    selected: { control: 'boolean' }, required: { control: 'boolean' }, fixed: { control: 'boolean' }, hidden: { control: 'boolean' }, child: { control: 'boolean' }, noteOpen: { control: 'boolean' },
    onSelect: { action: 'select' }, onTypeClick: { action: 'type' }, onDelete: { action: 'delete' }, onDuplicate: { action: 'duplicate' }, onRequired: { action: 'required' }, onToggleHide: { action: 'hide' }, onToggleNote: { action: 'note' },
    onAddAnswer: { action: 'add answer' }, onDeleteAnswer: { action: 'delete answer' }, onFollowUp: { action: 'follow-up' },
  },
} satisfies Meta<typeof QuestionCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const ANS = ['Arabic', 'English', 'German'];

/** Collapsed: title and type chip. */
export const Collapsed: Story = {};
/** Every one of the 20 answer types, collapsed. */
export const AllTypesCollapsed: Story = {
  render: (args) => (<div>{TYPES.map((t) => <QuestionCard key={t} {...args} title={`${t} question`} type={t} answers={t === 'Checklist' || t === 'Radio' || t === 'Dropdown' || t === 'Yes / No' ? ['Yes', 'No'] : []} />)}</div>),
};
/** Collapsed and required: red asterisk. */
export const CollapsedRequired: Story = { args: { required: true } };
/** Collapsed without a title. */
export const Untitled: Story = { args: { title: '' } };
/** Choice type: the first answers show under the title. */
export const CollapsedWithAnswers: Story = { args: { type: 'Checklist', answers: ANS } };
/** Collapsed with follow-ups: orange badge. */
export const CollapsedWithFollowUps: Story = { args: { type: 'Radio', answers: ['Yes', 'No'], followUps: 2 } };
/** Selected, free-text type: preview line. Pick any type from the control. */
export const Selected: Story = { args: { selected: true, type: 'Short Answer' } };
/** Selected, paragraph. */
export const SelectedParagraph: Story = { args: { selected: true, type: 'Paragraph', required: true } };
/** Selected, choice type: answers with "+ Follow-up" buttons. */
export const SelectedChoice: Story = { args: { selected: true, type: 'Checklist', answers: ANS, followUpCounts: [0, 2, 0] } };
/** Selected with the note field open. */
export const SelectedWithNote: Story = { args: { selected: true, type: 'Date', noteOpen: true, note: 'Use the date on your passport.' } };
/** Fixed question (linked to the profile), collapsed, renamed: system name and Fixed tag. */
export const FixedCollapsed: Story = { args: { title: 'Full name as in your passport', fixed: true, sysName: 'Passport Full Name', type: 'Short Answer' } };
/** Fixed question, selected: the type is locked. */
export const FixedSelected: Story = { args: { selected: true, title: 'Full name as in your passport', fixed: true, sysName: 'Passport Full Name', type: 'Short Answer' } };
/** Follow-up of another question: no follow-up buttons, "Only when shown". */
export const FollowUpChild: Story = { args: { selected: true, child: true, type: 'Radio', answers: ['Yes', 'No'], title: 'Which university?' } };
/** Core question, collapsed. */
export const CoreCollapsed: Story = { args: { kind: 'core', title: 'Date of Birth', required: true } };
/** Core question, selected: hide, duplicate, required. */
export const CoreSelected: Story = { args: { kind: 'core', selected: true, title: 'Date of Birth' } };
/** Core question hidden from this program. */
export const CoreHidden: Story = { args: { kind: 'core', selected: true, hidden: true, title: 'Date of Birth' } };
