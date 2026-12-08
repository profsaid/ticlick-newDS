import type { Meta, StoryObj } from '@storybook/react';
import { StatusBar } from './StatusBar';

const meta = {
  title: 'Organisms/StatusBar',
  component: StatusBar,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ width: 1248 }}><S /></div>],
  args: { page: { title: 'Leads', icon: 'tc:leads' }, bellPhase: 'ntf' },
  argTypes: { notificationsOpen: { control: 'boolean' }, onAskTia: { action: 'ask tia' }, bellPhase: { control: 'inline-radio', options: ['ntf', 'tasks', 'wd'] }, bellReduced: { control: 'boolean' }, onNotifications: { action: 'notifications' }, onInbox: { action: 'inbox' } },
} satisfies Meta<typeof StatusBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Page title (no sub pages), Ask Tia, the bell and Inbox. The bell shows its first phase: bell + purple badge (unread). */
export const Default: Story = {};
/** The title is a dropdown of the module's sub pages (Cultural Exchange · Applications). */
export const SubPageDropdown: Story = { args: { page: { title: 'Applications', icon: 'tc:application', group: 'Cultural Exchange' } } };
/** Dropdown open (tinted). */
export const SubPageDropdownOpen: Story = { args: { page: { title: 'Applications', icon: 'tc:application', group: 'Cultural Exchange', menuOpen: true } } };
/** A wizard page: back arrow before the title tile. */
export const WithBackLink: Story = { args: { page: { title: 'New program', icon: 'tc:course', backHref: '#programs', backLabel: 'Programs' } } };
/** Notifications panel open: bold bell (cycling paused). */
export const NotificationsOpen: Story = { args: { notificationsOpen: true } };
/** Bell, second phase: tasks icon + orange badge (open tasks). */
export const BellTasks: Story = { args: { bellPhase: 'tasks' } };
/** Bell, third phase: exit icon + red badge (withdrawal requests). */
export const BellWithdrawals: Story = { args: { bellPhase: 'wd' } };
/** Nothing waiting: the plain bell, no badge. */
export const BellNothingWaiting: Story = { args: { bell: { ntf: 0, tasks: 0, wd: 0 }, bellPhase: undefined } };
/** A part with 0 is skipped: no unread notifications, so the cycle starts on tasks. */
export const BellSkipsEmptyPart: Story = { args: { bell: { ntf: 0, tasks: 4, wd: 7 }, bellPhase: undefined } };
/** Reduced motion: no cycling, the bell with the total of the three counts. */
export const BellReducedMotion: Story = { args: { bellReduced: true, bellPhase: undefined } };
/** Cycling live: every second bell → tasks → exits, paused on hover / focus / while the panel is open. Not compared (moves). */
export const BellCycling: Story = { args: { bellPhase: undefined } };
