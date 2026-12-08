import type { Meta, StoryObj } from '@storybook/react';
import { NavSubItem } from './NavSubItem';

/** Sub items live in `.sub-wrap` (the vertical line) inside the side menu. */
const Menu = (Story: () => JSX.Element) => (
  <aside className="w-[264px] bg-sidemenu-bg flex flex-col">
    <nav id="menu-tabs" className="flex flex-col p-4">
      <div className="sub-wrap"><Story /></div>
    </nav>
  </aside>
);

const meta = {
  title: 'Molecules/Nav Sub Item',
  component: NavSubItem,
  decorators: [Menu],
  args: { label: 'Applications', active: false, locked: false },
  argTypes: { active: { control: 'boolean' }, locked: { control: 'boolean' } },
} satisfies Meta<typeof NavSubItem>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
/** Feature not in the plan: small lock after the label. */
export const Locked: Story = { args: { locked: true, label: 'Tracker' } };
