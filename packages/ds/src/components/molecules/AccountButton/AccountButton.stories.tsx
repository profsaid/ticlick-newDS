import type { Meta, StoryObj } from '@storybook/react';
import { AccountButton } from './AccountButton';

/** Bottom of the side menu column (264 px, `bg-sidemenu-bg`). */
const Menu = (Story: () => JSX.Element, ctx: { parameters: Record<string, unknown> }) => (
  <aside className="bg-sidemenu-bg flex flex-col" style={{ width: (ctx.parameters.menuWidth as number | undefined) ?? 264 }}><Story /></aside>
);

const meta = {
  title: 'Molecules/Account Button',
  component: AccountButton,
  decorators: [Menu],
  args: { initials: 'SG', name: 'Saeed gamal', org: 'Fawry - Egypt', open: false },
  argTypes: { open: { control: 'boolean' } },
} satisfies Meta<typeof AccountButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};
/** Account menu open: lighter background, chevron points down. */
export const Open: Story = { args: { open: true } };
/** Collapsed menu (80 px, as set by the shell): only the avatar, driven by `body.menu-collapsed`. */
export const Collapsed: Story = {
  parameters: { menuWidth: 80 },
  decorators: [
    (Story) => {
      document.body.classList.add('menu-collapsed');
      return <Story />;
    },
  ],
  beforeEach: () => () => document.body.classList.remove('menu-collapsed'),
};
