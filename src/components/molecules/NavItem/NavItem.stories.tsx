import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { NavItem } from './NavItem';
import { NavSubItem } from '@/components/molecules/NavSubItem';

/** The shell's side menu column: 264 px, `bg-sidemenu-bg`, items in `#menu-tabs`. */
const Menu = (Story: () => JSX.Element, ctx: { parameters: Record<string, unknown> }) => (
  <aside className="bg-sidemenu-bg flex flex-col" style={{ width: (ctx.parameters.menuWidth as number | undefined) ?? 264 }}>
    <nav id="menu-tabs" className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col p-4">
      <Story />
    </nav>
  </aside>
);

const meta = {
  title: 'Molecules/Nav Item',
  component: NavItem,
  decorators: [Menu],
  args: { label: 'Leads', icon: 'tc:leads', activeIcon: 'tcb:leads', active: false },
  argTypes: { active: { control: 'boolean' }, group: { control: 'boolean' }, expanded: { control: 'boolean' } },
} satisfies Meta<typeof NavItem>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Current module: yellow tint, border and bold icon. */
export const Active: Story = { args: { active: true } };
/** Group item (chevron down), sub items hidden. */
export const GroupCollapsed: Story = { args: { label: 'Study Abroad', icon: 'tc:study-abroad-program', activeIcon: 'tcb:study-abroad-program', group: true } };
const subs = (cur: string) => ['Tracker', 'Documents', 'Schools applications', 'Applications'].map((l) => <NavSubItem key={l} label={l} active={l === cur} />);
/** Group item expanded: chevron up, sub items below. */
export const GroupExpanded: Story = {
  args: { label: 'Study Abroad', icon: 'tc:study-abroad-program', activeIcon: 'tcb:study-abroad-program', group: true, expanded: true, active: true, children: subs('Applications') },
};
/** Group with the toggle wired. */
export const GroupInteractive: Story = {
  args: { label: 'Cultural Exchange', icon: 'tc:exchange-program', activeIcon: 'tcb:exchange-program', group: true },
  render: (a) => {
    const [open, setOpen] = useState(true);
    return <NavItem {...a} expanded={open} onToggle={() => setOpen(!open)}>{subs('Tracker')}</NavItem>;
  },
};
/** Collapsed menu (80 px, as set by the shell): the shell sets `body.menu-collapsed`, labels disappear and the icon is centred. */
export const Collapsed: Story = {
  args: { label: 'Dashboard', icon: 'tc:dashboard', activeIcon: 'tcb:dashboard', active: true },
  parameters: { menuWidth: 80, docs: { description: { story: 'Adds `menu-collapsed` to `<body>` like the shell does.' } } },
  decorators: [
    (Story) => {
      document.body.classList.add('menu-collapsed');
      return <Story />;
    },
  ],
  beforeEach: () => () => document.body.classList.remove('menu-collapsed'),
};
