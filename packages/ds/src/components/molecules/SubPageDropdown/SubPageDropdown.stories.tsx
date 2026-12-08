import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { GROUPS } from '@/components/organisms/SideMenu';
import { SubPageDropdown } from './SubPageDropdown';

const meta = {
  title: 'Molecules/Sub Page Dropdown',
  component: SubPageDropdown,
  decorators: [(Story) => <div className="text-base font-semibold text-grey-1000" style={{ paddingLeft: 6 }}><Story /></div>],
  args: { label: 'Applications', group: 'Study Abroad', open: false },
  argTypes: { open: { control: 'boolean' } },
} satisfies Meta<typeof SubPageDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Page title with the up / down chevron pair. */
export const Collapsed: Story = {};
/** Menu open: tinted background. The list of sibling sub-pages with a tick on the current one is DropdownMenu. */
export const MenuOpen: Story = { args: { open: true } };
export const LongTitle: Story = { args: { label: 'Schools applications' } };

/** Trigger with its DropdownMenu: sibling sub-pages, tick on the current one. */
export const WithMenu: Story = {
  render: (a) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    return (
      <div style={{ height: 220 }}>
        <span ref={setAnchor as never} style={{ display: 'inline-block' }}>
          <SubPageDropdown {...a} open={open} onClick={() => setOpen(!open)} />
        </span>
        <DropdownMenu items={['Tracker', 'Documents', 'Schools applications', 'Applications']} current="Applications" anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} onPick={() => setOpen(false)} />
      </div>
    );
  },
};

/** Cultural Exchange: the switcher lists All Participants after Applications (7 Dec). The side menu does not list it; it keeps Applications lit. */
export const CulturalExchangeMenu: Story = {
  args: { label: 'All Participants', group: 'Cultural Exchange' },
  render: (a) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    return (
      <div style={{ height: 260 }}>
        <span ref={setAnchor as never} style={{ display: 'inline-block' }}>
          <SubPageDropdown {...a} open={open} onClick={() => setOpen(!open)} />
        </span>
        <DropdownMenu items={GROUPS.ce.subs.map((x) => x[1])} current="All Participants" anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} onPick={() => setOpen(false)} />
      </div>
    );
  },
};
