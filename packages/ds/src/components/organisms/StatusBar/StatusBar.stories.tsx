import type { Meta, StoryObj } from '@storybook/react';
import { StatusBar } from './StatusBar';

const meta = {
  title: 'Organisms/StatusBar',
  component: StatusBar,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ width: 1248 }}><S /></div>],
  args: { page: { title: 'Leads', icon: 'tc:leads' } },
  argTypes: { notificationsOpen: { control: 'boolean' }, onAskTia: { action: 'ask tia' }, onTasks: { action: 'tasks' }, onNotifications: { action: 'notifications' }, onInbox: { action: 'inbox' } },
} satisfies Meta<typeof StatusBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Page title (no sub pages) and the four actions. */
export const Default: Story = {};
/** The title is a dropdown of the module's sub pages (Cultural Exchange · Applications). */
export const SubPageDropdown: Story = { args: { page: { title: 'Applications', icon: 'tc:application', group: 'Cultural Exchange' } } };
/** Dropdown open (tinted). */
export const SubPageDropdownOpen: Story = { args: { page: { title: 'Applications', icon: 'tc:application', group: 'Cultural Exchange', menuOpen: true } } };
/** A wizard page: back arrow before the title tile. */
export const WithBackLink: Story = { args: { page: { title: 'New program', icon: 'tc:course', backHref: '#programs', backLabel: 'Programs' } } };
/** Notifications panel open: filled purple bell. */
export const NotificationsOpen: Story = { args: { notificationsOpen: true } };
