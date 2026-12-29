import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from './DropdownMenu';
import type { DropdownItem } from './DropdownMenu';

const STATUS = ['New', 'Contacted', 'Qualified', 'Lost'];
const ACTIONS: DropdownItem[] = [
  { label: 'Edit', icon: 'v:edit' },
  { label: 'Copy link', icon: 'v:link' },
  { label: 'Export', icon: 'v:export' },
  { label: 'Delete', icon: 'v:trash', danger: true },
];
const STAGES = ['Applied', 'Documents', 'Interview', 'Visa', 'Placement', 'Arrived', 'Completed', 'Withdrawn'];
const ENROLL: DropdownItem[] = [
  { group: 'Cultural Exchange' },
  { label: 'Work and Travel', disabled: true, badge: 'Enrolled', tip: 'Already enrolled in this program' },
  'Internship',
  'Teach Abroad',
  { group: 'Study Abroad' },
  'Au Pair',
  'Language Course',
];
const MANY = Array.from({ length: 16 }, (_, i) => `Option ${i + 1}`);

const meta = {
  title: 'Molecules/DropdownMenu',
  component: DropdownMenu,
  args: { items: STATUS, open: true },
  argTypes: {
    items: { control: 'object' },
    current: { control: 'text' },
    search: { control: 'boolean' },
    field: { control: 'text' },
    fit: { control: 'boolean' },
    right: { control: 'boolean' },
    open: { control: 'boolean' },
    anchor: { control: false },
    onPick: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof DropdownMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 5 options or fewer: no search. */
export const UpTo5Options: Story = { args: { items: STATUS } };
/** The current value gets the purple tint and a tick. */
export const WithCurrent: Story = { args: { items: STATUS, current: 'Qualified' } };
/** More than 5 options: the search field appears (first row highlighted), the list scrolls under it. */
export const Over5WithSearch: Story = { args: { items: STAGES, current: 'Interview', field: 'Stage' } };
/** T-005: with a long list the search stays fixed and only the list scrolls (max 280 px). */
export const ListScrollsSearchFixed: Story = { args: { items: MANY } };
/** Group headings, a disabled row with a badge and a tooltip text (`data-tip`). */
export const GroupsAndDisabled: Story = { args: { items: ENROLL, field: 'Program' } };
/** Icons, with a danger row. */
export const IconsAndDanger: Story = { args: { items: ACTIONS } };
export const NoMatches: Story = { args: { items: STAGES, defaultQuery: 'zzz' } };
/** `create`: typing a value that is not in the list offers to add it. */
export const CreateNew: Story = { args: { items: STAGES, search: true, create: true, defaultQuery: 'Orientation' } };

/** Positioned mode: portalled to `body`, `position:fixed` 4 px under the trigger (flips above, clamps to the window). */
export const Anchored: Story = {
  render: (args) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    return (
      <div style={{ height: 360 }}>
        <button ref={setAnchor} type="button" className="btn btn-w h-10 px-4" aria-haspopup="menu" onClick={() => setOpen((o) => !o)}>Stage</button>
        <DropdownMenu {...args} anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} onPick={() => setOpen(false)} />
      </div>
    );
  },
  args: { items: STAGES, current: 'Interview', field: 'Stage', fit: true },
};
