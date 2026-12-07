import type { Meta, StoryObj } from '@storybook/react';
import { NotificationCard, NotificationGroupLabel, NotificationEmpty, NotificationSkeleton } from './NotificationCard';

const meta = {
  title: 'Molecules/NotificationCard',
  component: NotificationCard,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { icon: 'prog', title: 'New program available', body: 'A new opportunity has just been added. Take a look before applications close.', time: '12:30 AM', unread: false },
  argTypes: { icon: { control: 'text' }, unread: { control: 'boolean' }, onRead: { action: 'read' } },
} satisfies Meta<typeof NotificationCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Read notification. */
export const Read: Story = {};
/** Unread: tinted disc, darker text, dot; the card is a button. */
export const Unread: Story = { args: { icon: 'user', title: 'Complete your profile', body: 'A few more details are needed before you can continue.', time: '12:30 AM', unread: true } };
/** Read, user icon (grey tone). */
export const ReadUserIcon: Story = { args: { icon: 'user', title: 'Complete your profile', body: 'A few more details are needed before you can continue.' } };
/** Emoji icon, unread. */
export const EmojiUnread: Story = { args: { icon: '👋', title: 'Welcome to Ticlick!', body: 'Your journeys start here. Complete your profile to unlock everything.', time: 'Now', unread: true } };
/** Celebration emoji on its warm disc. */
export const EmojiRead: Story = { args: { icon: '🎉', title: 'Application approved', body: 'Congratulations! You can now move to the next step.' } };
/** Avatar glyph. */
export const AvatarIcon: Story = { args: { icon: 'avatar', title: 'Invite your friends', body: 'Help someone start their journey and earn rewards together.' } };
/** Long title is cut with an ellipsis; the full text is the tooltip. */
export const LongTitle: Story = { args: { icon: 'ask', title: 'Action required for your application', body: 'Some sections need to be updated before we can continue.' } };
/** List with day headings. */
export const List: Story = {
  render: () => (
    <div className="flex flex-col">
      <NotificationGroupLabel>Today</NotificationGroupLabel>
      <NotificationCard icon="👋" title="Welcome to Ticlick!" body="Your journeys start here. Complete your profile to unlock everything." time="Now" />
      <NotificationCard icon="user" title="Complete your profile" body="A few more details are needed before you can continue." time="12:30 AM" unread />
      <NotificationGroupLabel>Yesterday</NotificationGroupLabel>
      <NotificationCard icon="prog" title="New program available" body="A new opportunity has just been added. Take a look before applications close." time="12:30 AM" />
    </div>
  ),
};
/** Loading skeleton. */
export const Loading: Story = { render: () => <NotificationSkeleton /> };
/** Empty list. */
export const Empty: Story = { render: () => <div style={{ height: 420, display: 'flex', flexDirection: 'column' }}><NotificationEmpty /></div> };
