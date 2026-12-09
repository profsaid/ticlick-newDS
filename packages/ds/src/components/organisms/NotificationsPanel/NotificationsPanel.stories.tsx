import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { NotificationsPanel, type NotificationsTab } from './NotificationsPanel';
import { NOTIFICATIONS, NOTIFICATION_TASKS, NOTIFICATION_WITHDRAWALS, NOTIFICATION_WITHDRAWALS_MINE } from './fixtures';

const meta = {
  title: 'Organisms/NotificationsPanel',
  component: NotificationsPanel,
  args: { items: NOTIFICATIONS, tasks: NOTIFICATION_TASKS, withdrawals: NOTIFICATION_WITHDRAWALS, tab: 'ntf', loaded: true, inline: true },
  argTypes: {
    tab: { control: 'inline-radio', options: ['ntf', 'tasks', 'wd'] }, loaded: { control: 'boolean' },
    onTab: { action: 'tab' }, onRead: { action: 'read' }, onMarkAll: { action: 'mark all' }, onClose: { action: 'close' },
    onTaskOpen: { action: 'task' }, onWithdrawalOpen: { action: 'open profile' }, onWithdrawalAccept: { action: 'accept' }, onWithdrawalReject: { action: 'reject' },
  },
} satisfies Meta<typeof NotificationsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Notifications tab (purple): Today and Yesterday groups, three unread cards, counts on the three tabs, "Mark all as read" as the tick icon in the header. */
export const Notifications: Story = {};
/** Tasks tab (orange): the open tasks; an Overdue task is red. */
export const Tasks: Story = { args: { tab: 'tasks' } };
/** Tasks tab with no open tasks. */
export const TasksEmpty: Story = { args: { tab: 'tasks', tasks: [] } };
/** Withdrawals tab (red): requests from the Student Portal; the name opens the profile, Accept opens the exit dialog, Reject keeps the participant. */
export const Withdrawals: Story = { args: { tab: 'wd' } };
/** Withdrawals tab with no requests. */
export const WithdrawalsEmpty: Story = { args: { tab: 'wd', withdrawals: [] } };
/** 9 Dec: only the requests of students assigned to me, then "Show all withdrawals" with the count of every request (opens Tracker › Exited › Pending). */
export const WithdrawalsMine: Story = { args: { tab: 'wd', withdrawals: NOTIFICATION_WITHDRAWALS_MINE, allWithdrawals: NOTIFICATION_WITHDRAWALS.length } };
/** 9 Dec: none assigned to me, but other requests exist — the link still shows. */
export const WithdrawalsMineEmpty: Story = { args: { tab: 'wd', withdrawals: [], allWithdrawals: NOTIFICATION_WITHDRAWALS.length } };
/** Everything read: the tick icon is disabled, no count on the Notifications tab. */
export const MarkAllDisabled: Story = { args: { items: NOTIFICATIONS.map((i) => ({ ...i, unread: false })) } };
/** First load: skeleton rows, the tick icon disabled. */
export const Loading: Story = { args: { loaded: false } };
/** No notifications at all: the empty illustration. */
export const Empty: Story = { args: { items: [] } };
/** Wired: tabs, mark one, mark all, accept / reject a request. */
export const Interactive: Story = {
  render: (a) => {
    const [items, setItems] = useState(NOTIFICATIONS);
    const [wd, setWd] = useState(NOTIFICATION_WITHDRAWALS);
    const [tab, setTab] = useState<NotificationsTab>('ntf');
    return (
      <NotificationsPanel {...a} items={items} withdrawals={wd} tab={tab} onTab={setTab}
        onRead={(id) => setItems(items.map((i) => (i.id === id ? { ...i, unread: false } : i)))}
        onMarkAll={() => setItems(items.map((i) => ({ ...i, unread: false })))}
        onWithdrawalAccept={(id) => setWd(wd.filter((r) => r.id !== id))}
        onWithdrawalReject={(id) => setWd(wd.filter((r) => r.id !== id))} />
    );
  },
};
