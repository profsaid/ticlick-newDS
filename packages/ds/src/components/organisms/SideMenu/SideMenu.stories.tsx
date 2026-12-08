import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SideMenu } from './SideMenu';

const meta = {
  title: 'Organisms/SideMenu',
  component: SideMenu,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <div style={{ height: 982, display: 'flex' }}><S /></div>],
  args: { activeGroup: 'ce', activeSub: 'apps', expanded: { ce: true } },
  argTypes: {
    collapsed: { control: 'boolean' }, saLocked: { control: 'boolean' }, accountOpen: { control: 'boolean' },
    onToggleGroup: { action: 'toggle group' }, onToggleCollapsed: { action: 'collapse' }, onSearch: { action: 'search' }, onAccountClick: { action: 'account' },
  },
} satisfies Meta<typeof SideMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** 264 px, Cultural Exchange open with Applications active (route `#applications`). */
export const Expanded: Story = {};
/** Route `#all-participants`: the menu does not list All Participants, so Applications stays highlighted. */
export const AllParticipantsOpen: Story = { args: { activeSub: 'all' } };
/** 80 px: labels hidden, icons centred, avatar only. */
export const Collapsed: Story = { args: { collapsed: true } };
/** A single module, no group open. */
export const ActiveLink: Story = { args: { activeGroup: 'leads', activeSub: null, expanded: {} } };
/** Only the Dashboard is active. */
export const Dashboard: Story = { args: { activeGroup: 'dashboard', activeSub: null, expanded: {} } };
/** Study Abroad is not in the plan: lock after each Study Abroad sub page. */
export const StudyAbroadLocked: Story = { args: { activeGroup: 'programs', activeSub: 'ex', expanded: { programs: true }, saLocked: true } };
/** Account menu open: lighter account block. */
export const AccountOpen: Story = { args: { accountOpen: true } };
/** Accordion: opening a group closes the others (the shell keeps one group open). */
export const Accordion: Story = {
  render: (a) => {
    const [open, setOpen] = useState<Record<string, boolean>>({ ce: true });
    return <SideMenu {...a} expanded={open} onToggleGroup={(g) => setOpen(open[g] ? {} : { [g]: true })} />;
  },
};
