import type { Meta, StoryObj } from '@storybook/react';
import { MessagePage } from './MessagePage';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { Card } from '@/components/molecules/Card';

const meta: Meta<typeof MessagePage> = { title: 'Templates/MessagePage', component: MessagePage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof MessagePage>;

/** `centered`: notice in the middle of the page (Not Found). */
export const Centered: Story = {
  render: () => (
    <MessagePage route="notfound" layout="centered">
      <span className="w-16 h-16 rounded-full bg-primary-50 inline-flex items-center justify-center"><Icon name="v:search" size={28} color="var(--c-primary-1000)" /></span>
      <h1 className="text-xl font-semibold text-grey-1000">Page not found</h1>
      <p className="text-sm text-grey-600 max-w-sm">It may have moved, or the link is wrong.</p>
      <Button size="40">Go to Leads</Button>
    </MessagePage>
  ),
};
/** `padded`: heading and a card (Brand Theme). */
export const Padded: Story = {
  render: () => (
    <MessagePage route="brand-theme" layout="padded">
      <div className="p-6"><h1 className="text-xl font-semibold text-grey-1000">Brand Theme</h1><Card className="mt-6 py-20 flex flex-col items-center gap-2 text-center"><div className="font-semibold text-grey-1000">Brand Theme is not designed yet</div><div className="text-sm text-grey-600">This page is intentionally empty for now.</div></Card></div>
    </MessagePage>
  ),
};
/** Study Abroad locked: the menu items of Study Abroad show the lock. */
export const PlanLocked: Story = {
  render: () => (
    <MessagePage route="sa/tracker" saLocked layout="centered">
      <h1 className="text-2xl font-semibold text-grey-1000">Study Abroad isn't in your plan</h1>
      <p className="text-sm text-grey-600 max-w-md">Subscribe to unlock it.</p>
    </MessagePage>
  ),
};
