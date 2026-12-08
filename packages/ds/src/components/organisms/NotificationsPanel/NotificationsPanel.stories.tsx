import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { NotificationsPanel } from './NotificationsPanel';
import { NOTIFICATIONS } from './fixtures';

const meta = {
  title: 'Organisms/NotificationsPanel',
  component: NotificationsPanel,
  args: { items: NOTIFICATIONS, tab: 'all', loaded: true, inline: true },
  argTypes: { tab: { control: 'inline-radio', options: ['all', 'unread'] }, loaded: { control: 'boolean' }, onTab: { action: 'tab' }, onRead: { action: 'read' }, onMarkAll: { action: 'mark all' }, onClose: { action: 'close' } },
} satisfies Meta<typeof NotificationsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** All tab: Today and Yesterday groups, one unread card, "Mark all as read" enabled. */
export const All: Story = {};
/** Unread tab: only the unread cards. */
export const Unread: Story = { args: { tab: 'unread' } };
/** Everything read: "Mark all as read" is disabled. */
export const MarkAllDisabled: Story = { args: { items: NOTIFICATIONS.map((i) => ({ ...i, unread: false })) } };
/** First load: skeleton rows, "Mark all as read" disabled. */
export const Loading: Story = { args: { loaded: false } };
/** Unread tab with nothing unread: the empty illustration. */
export const Empty: Story = { args: { tab: 'unread', items: NOTIFICATIONS.map((i) => ({ ...i, unread: false })) } };
/** Wired: tabs, mark one, mark all. */
export const Interactive: Story = {
  render: (a) => {
    const [items, setItems] = useState(NOTIFICATIONS);
    const [tab, setTab] = useState<'all' | 'unread'>('all');
    return (
      <NotificationsPanel {...a} items={items} tab={tab} onTab={setTab}
        onRead={(id) => setItems(items.map((i) => (i.id === id ? { ...i, unread: false } : i)))}
        onMarkAll={() => setItems(items.map((i) => ({ ...i, unread: false })))} />
    );
  },
};
