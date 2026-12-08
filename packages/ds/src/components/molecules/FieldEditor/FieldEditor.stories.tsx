import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '@/components/atoms/Avatar';
import { RankTag } from '@/components/atoms/RankTag';
import { ENG, EMAIL_RULE, LABELS, LEAD_ST, MEETING_NOTE, PEOPLE, PROGS, STAT_CLS, UNIS } from '@/components/molecules/EditableField/fieldSamples';
import { FieldEditor } from './FieldEditor';

const meta = {
  title: 'Molecules/FieldEditor',
  component: FieldEditor,
  // every story draws the open editor in the page flow (`inline`) in a 236 px cell column
  args: { type: 'short', label: 'City', value: 'Cairo', inline: true, width: 220, max: 60 },
  argTypes: {
    type: { control: 'select', options: ['short', 'num', 'long', 'date', 'single', 'multi', 'country', 'dd'] },
    value: { control: 'object' },
    options: { control: 'object' },
    required: { control: 'boolean' },
    age: { control: 'boolean' },
    search: { control: 'boolean' },
    clearable: { control: 'boolean' },
    creatable: { control: 'boolean' },
    inline: { control: 'boolean' },
    anchor: { control: false },
    validate: { control: false },
    renderView: { control: false },
    renderOption: { control: false },
    onSave: { action: 'save' },
    onCancel: { action: 'cancel' },
    onTab: { action: 'tab' },
    onCreateLabel: { action: 'createLabel' },
  },
  decorators: [(S) => <div style={{ minHeight: 40 }}><S /></div>],
} satisfies Meta<typeof FieldEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Short Text: the box covers the cell. Enter / Tab / click outside save, Esc cancels. */
export const ShortText: Story = {};
/** Short Text, required and empty: "Full Name is required". */
export const ShortTextRequiredError: Story = { args: { label: 'Full Name', value: '', required: true, max: 80, error: 'Full Name is required' } };
/** Short Text with the e-mail rule: the red frame and message. */
export const ShortTextInvalid: Story = { args: { label: 'Email', value: 'sara.hassan', max: 80, validate: EMAIL_RULE, error: 'Enter a valid email, like name@mail.com' } };
/** Long Text: textarea, counter "n / max", key hint. */
export const LongText: Story = { args: { type: 'long', label: 'Meetings Note', value: MEETING_NOTE, max: 500, width: 320 } };
/** Numbers: value right-aligned with the up / down stepper. */
export const Numbers: Story = { args: { type: 'num', label: 'Seats', value: 12, min: 0, numMax: 99 } };
/** Numbers with a bad value: "Numbers only" / "Enter a number from 0 to 99". */
export const NumbersError: Story = { args: { type: 'num', label: 'Seats', value: 120, min: 0, numMax: 99, error: 'Enter a number from 0 to 99' } };
/** Date: calendar with Today and Clear Selection. */
export const DatePicker: Story = { args: { type: 'date', label: 'Share at', value: '2026-11-28', width: 280 } };
/** Date of birth with a value: calendar on its month, no future days. */
export const DateOfBirth: Story = { args: { type: 'date', label: 'Age', value: '2002-05-14', age: true, hint: 'Date of birth', width: 280 } };
/** Date of birth empty: opens on the years. */
export const DateOfBirthEmpty: Story = { args: { type: 'date', label: 'Age', value: '', age: true, hint: 'Date of birth', width: 280 } };
/** Single Selection, more than 5 options: search box, pills, tick on the current, "Clear Selection". */
export const SingleSelection: Story = { args: { type: 'single', label: 'Status', value: 'Contacted', options: LEAD_ST, optionClass: STAT_CLS, width: 250 } };
/** Single Selection with few options (no search) and a custom option view (rank tag). */
export const SingleFewOptions: Story = { args: { type: 'single', label: 'Ranks', value: 'Hot', options: ['Hot', 'Warm', 'Cold'], search: false, renderView: (o: string) => <RankTag value={o} />, width: 250 } };
/** Single Selection with an "Unassigned" row first and avatar rows (assigned to). */
export const SingleWithNoneRow: Story = {
  args: {
    type: 'single', label: 'Assigned to', value: 'Aya Alaa', options: PEOPLE, search: true, noneLabel: 'Unassigned', searchPlaceholder: 'Search employees…', width: 250,
    renderOption: (o: string) => <><Avatar name={o} size={22} /><span className="flex-1 text-left truncate">{o}</span></>,
  },
};
/** Multiple Selection: check squares, search, "Clear Selection", Cancel, "Apply (n)". */
export const MultipleSelection: Story = { args: { type: 'multi', label: 'Programs', value: PROGS.slice(0, 2), options: PROGS, width: 300 } };
/** Multiple Selection with nothing picked. */
export const MultipleEmpty: Story = { args: { type: 'multi', label: 'Programs', value: [], options: PROGS, width: 300 } };
/** Multiple Selection of labels: coloured rows, "+ New label" under the list. */
export const MultipleLabels: Story = {
  args: {
    type: 'multi', label: 'Labels', value: ['VIP'], options: LABELS.map((l) => l[0]), creatable: true, searchPlaceholder: 'Search labels…', width: 300,
    renderOption: (o: string) => <span className={`pill !h-6 !px-2 !text-[11px] ${LABELS.find((x) => x[0] === o)?.[1] ?? ''}`}>{o}</span>,
  },
};
/** Dropdown: plain text rows, tick on the current. */
export const Dropdown: Story = { args: { type: 'dd', label: 'University', value: UNIS[1], options: UNIS, width: 250 } };
/** Dropdown with five options: no search. */
export const DropdownNoSearch: Story = { args: { type: 'dd', label: 'English Level', value: ENG[2], options: ENG, search: false, width: 250 } };
/** Country: flag + name rows. */
export const Country: Story = { args: { type: 'country', label: 'Nationality', value: 'Egypt', width: 250 } };
/** Single selection with plain text rows (program picker: the cell shows a grey pill, the list shows the name). */
export const SinglePlainText: Story = { args: { type: 'single', label: 'Program', value: PROGS[1], options: PROGS, renderOption: (o: string) => <span className="flex-1 text-left truncate">{o}</span>, width: 250 } };
/** Label creation inside the editor: type a new name, "Create label" opens the form (see LabelForm). */
export const CreateLabelFlow: Story = {
  args: {
    type: 'multi', label: 'Labels', value: [], options: LABELS.map((l) => l[0]), creatable: true, searchPlaceholder: 'Search labels…', width: 300,
    renderOption: (o: string) => <span className={`pill !h-6 !px-2 !text-[11px] ${LABELS.find((x) => x[0] === o)?.[1] ?? 'bg-grey-100 text-grey-700'}`}>{o}</span>,
  },
  render: (a) => {
    const [opts, setOpts] = useState(a.options ?? []);
    return <FieldEditor {...a} options={opts} onCreateLabel={(n, c) => { setOpts((o) => [...o, n]); a.onCreateLabel?.(n, c); }} />;
  },
};
