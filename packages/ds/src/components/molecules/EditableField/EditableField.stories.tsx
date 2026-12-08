import type { Meta, StoryObj } from '@storybook/react';
import { RankTag } from '@/components/atoms/RankTag';
import { Avatar } from '@/components/atoms/Avatar';
import { EditableField } from './EditableField';
import { ENG, LABELS, LEAD_ST, MEETING_NOTE, NEU, PROGS, STAT_CLS } from './fieldSamples';

const meta = {
  title: 'Molecules/EditableField',
  component: EditableField,
  args: { type: 'short', label: 'City', value: 'Cairo' },
  argTypes: {
    type: { control: 'select', options: ['short', 'long', 'num', 'phone', 'date', 'single', 'multi', 'country', 'dd'] },
    value: { control: 'object' },
    lock: { control: 'text' },
    copy: { control: 'boolean' },
    editing: { control: 'boolean' },
    saved: { control: 'boolean' },
    age: { control: 'boolean' },
    oneTag: { control: 'boolean' },
    options: { control: 'object' },
    cls: { control: 'object' },
    pill: { control: false },
    render: { control: false },
    after: { control: false },
    onOpen: { control: false },
    onCopy: { control: false },
    onLocked: { control: false },
  },
  // the cell sits in a 220 px table column; `.fc` has a -8 px side margin (as in the table cell)
  decorators: [(S) => <div style={{ width: 220, padding: '0 8px', boxSizing: 'content-box' }}><S /></div>],
} satisfies Meta<typeof EditableField>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Short text with a value. Hover shows the pen. */
export const ShortText: Story = {};
/** Empty: "—"; "+ Add" replaces it on hover. */
export const Empty: Story = { args: { value: '' } };
/** Long text: one line, full text in the browser tooltip. */
export const LongText: Story = { args: { type: 'long', label: 'Meetings Note', value: MEETING_NOTE } };
/** Number. */
export const Numbers: Story = { args: { type: 'num', label: 'Seats', value: 12 } };
/** Date shown as "14 May 2002". */
export const DateValue: Story = { args: { type: 'date', label: 'Share at', value: '2026-11-28' } };
/** Date of birth shows the age; the title says "Born …". */
export const Age: Story = { args: { type: 'date', label: 'Age', value: '2002-05-14', age: true } };
/** Single selection with its pill. */
export const SingleSelection: Story = { args: { type: 'single', label: 'Status', value: 'Contacted', options: LEAD_ST, cls: STAT_CLS } };
/** Single selection with a custom view (the rank tag). */
export const SingleCustomView: Story = { args: { type: 'single', label: 'Ranks', value: 'Hot', options: ['Hot', 'Warm', 'Cold'], render: (v: string) => <RankTag value={v} /> } };
/** Single selection with the avatar view (assigned to). */
export const SingleAvatar: Story = { args: { type: 'single', label: 'Assigned to', value: 'Aya Alaa', render: (v: string) => <><Avatar name={v} size={20} /><span className="cell">{v}</span></> } };
/** Multiple selection: two tags then "+n"; hover the tags to list every value. */
export const MultipleSelection: Story = { args: { type: 'multi', label: 'Programs', value: PROGS.slice(0, 3), pill: () => NEU } };
/** Multiple selection in tables / `one`: one tag + "+n". */
export const MultipleOneTag: Story = { args: { type: 'multi', label: 'Programs', value: PROGS.slice(0, 3), pill: () => NEU, oneTag: true } };
/** Multiple selection with one value only (no "+n", no tooltip). */
export const MultipleSingleValue: Story = { args: { type: 'multi', label: 'Programs', value: [PROGS[0]], pill: () => NEU } };
/** Dropdown (plain text value). */
export const Dropdown: Story = { args: { type: 'dd', label: 'English Level', value: ENG[2], options: ENG } };
/** Country: flag + name. */
export const Country: Story = { args: { type: 'country', label: 'Nationality', value: 'Germany' } };
/** Phone: flag, code and number; click copies, the pen edits. */
export const Phone: Story = { args: { type: 'phone', label: 'Phone Number', value: ['+20', '1001234567'] } };
/** Phone with no code: no flag. */
export const PhoneNoCode: Story = { args: { type: 'phone', label: 'Phone Number', value: [null, '1001234567'] } };
/** Empty phone. */
export const PhoneEmpty: Story = { args: { type: 'phone', label: 'Phone Number', value: null } };
/** Copy on click (e-mail, link): click copies, the pen edits. */
export const CopyOnClick: Story = { args: { type: 'short', label: 'Email', value: 'sara.hassan@mail.com', copy: true } };
/** Copy cell right after a copy: green background, green copy icon (0.9 s). */
export const Copied: Story = { render: (a) => <EditableField {...a} type="short" label="Email" value="sara.hassan@mail.com" copy className="fc-copied" /> };
/** Locked: not-allowed cursor, lock icon on hover, no editor; click or Enter shows the reason. */
export const Locked: Story = { args: { type: 'short', label: 'Source', value: 'Website form', lock: 'Source is set automatically from the lead form' } };
/** Locked and empty. */
export const LockedEmpty: Story = { args: { type: 'short', label: 'Source', value: '', lock: 'Source is set automatically from the lead form' } };
/** The editor is open on this cell: white, primary border and ring. */
export const Editing: Story = { args: { editing: true } };
/** Just saved: green flash that fades in 0.9 s. */
export const Saved: Story = { args: { saved: true } };
/** Labels with their colours (multi). */
export const MultipleLabels: Story = { args: { type: 'multi', label: 'Labels', value: ['VIP', 'Urgent'], pill: (l: string) => LABELS.find((x) => x[0] === l)?.[1] ?? NEU } };
