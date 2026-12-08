import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { PickerPopover } from './PickerPopover';
import type { PickerItem } from './PickerPopover';

const PEOPLE = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
const people = (cur?: string): PickerItem[] => PEOPLE.map((o) => ({
  value: o,
  content: (
    <>
      <Avatar name={o} size={22} />
      <span className="flex-1 truncate">{o}</span>
      {cur === o ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
    </>
  ),
}));
const STATUS = ['New', 'Contacted', 'Qualified', 'Lost'].map((v) => ({ value: v, content: v }));
const LABELS: [string, boolean][] = [['VIP', true], ['Follow up', false], ['Visa', true], ['Scholarship', false]];
const labels: PickerItem[] = LABELS.map(([l, on]) => ({
  value: l,
  content: (
    <>
      <span className={`w-4 h-4 rounded border ${on ? 'bg-primary-1000 border-primary-1000' : 'border-grey-400'} inline-flex items-center justify-center`}>
        {on ? (
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="var(--c-white)" strokeWidth="2.4" strokeLinecap="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
        ) : null}
      </span>
      <span className="flex-1">{l}</span>
    </>
  ),
}));

const meta = {
  title: 'Molecules/PickerPopover',
  component: PickerPopover,
  args: { items: STATUS, open: true },
  argTypes: {
    items: { control: 'object' },
    search: { control: 'text' },
    multi: { control: 'boolean' },
    footer: { control: 'object' },
    open: { control: 'boolean' },
    anchor: { control: false },
    onPick: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof PickerPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Single pick, no search (bulk "set status"). */
export const Single: Story = {};
/** Single pick with search, avatar rows and the current one ticked (assign to an employee). */
export const SingleWithSearch: Story = { args: { items: people('Aya Alaa'), search: 'Search employees…' } };
/** Multi pick: stays open after a pick; rows show their own checkbox squares (labels). */
export const Multi: Story = { args: { items: labels, search: 'Search labels…', multi: true } };
/** Footer action under a divider (red). */
export const WithFooter: Story = { args: { items: people(), search: 'Search employees…', footer: { label: 'Unassign', value: '' } } };
export const NoMatches: Story = { args: { items: people(), search: 'Search employees…', defaultQuery: 'zzz' } };

/** Positioned mode: portalled to `body`, `position:fixed` 4 px under the trigger. */
export const Anchored: Story = {
  render: (args) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    return (
      <div style={{ height: 360 }}>
        <button ref={setAnchor} type="button" className="btn btn-w h-10 px-4" aria-haspopup="menu" onClick={() => setOpen((o) => !o)}>Assign to</button>
        <PickerPopover {...args} anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} />
      </div>
    );
  },
  args: { items: people('Aya Alaa'), search: 'Search employees…' },
};
