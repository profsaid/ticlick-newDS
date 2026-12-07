import type { Meta, StoryObj } from '@storybook/react';
import { MessagePage } from '@/components/templates/MessagePage';
import { Card } from '@/components/molecules/Card';
import { Icon } from '@/components/atoms/Icon';

export default { title: 'Pages/Settings/Brand Theme', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#brand-theme` — `pgBrand`: not designed yet (the prototype's own placeholder). */
export const Default: Story = {
  render: () => (
    <MessagePage route="brand-theme">
      <div className="p-6">
        <h1 className="text-xl font-semibold text-grey-1000">Brand Theme</h1>
        <Card className="mt-6 py-20 flex flex-col items-center gap-2 text-center">
          <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:layers" size={24} color="var(--c-primary-1000)" /></div>
          <div className="font-semibold text-grey-1000">Brand Theme is not designed yet</div>
          <div className="text-sm text-grey-600">This page is intentionally empty for now.</div>
        </Card>
      </div>
    </MessagePage>
  ),
};
