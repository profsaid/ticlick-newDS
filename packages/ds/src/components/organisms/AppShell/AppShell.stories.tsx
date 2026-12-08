import type { Meta, StoryObj } from '@storybook/react';
import { AppShell } from './AppShell';

const meta = {
  title: 'Organisms/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: {
    height: 982,
    menu: { activeGroup: 'leads', activeSub: null, expanded: {} },
    statusBar: { page: { title: 'Leads', icon: 'tc:leads' } },
  },
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

const Page = () => <div className="p-6 text-sm text-grey-700">Page content goes in <code>{'<main id="page">'}</code>.</div>;

/** Side menu + status bar + empty page area. */
export const Default: Story = { render: (a) => <AppShell {...a}><Page /></AppShell> };
/** Menu collapsed to 80 px. */
export const MenuCollapsed: Story = { args: { menu: { collapsed: true, activeGroup: 'leads', activeSub: null, expanded: {} } }, render: (a) => <AppShell {...a}><Page /></AppShell> };
/** A module with a sub page: menu group open, title is the sub-page dropdown. */
export const ModulePage: Story = {
  args: {
    menu: { activeGroup: 'ce', activeSub: 'apps', expanded: { ce: true } },
    statusBar: { page: { title: 'Applications', icon: 'tc:application', group: 'Cultural Exchange' } },
  },
  render: (a) => <AppShell {...a}><Page /></AppShell>,
};
