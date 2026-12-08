import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/NoSubscription';

export default { title: 'Pages/Study Abroad/Not In Plan', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** Any `#sa/*` route while `S.saSub` is false — `pgNoSub`: Study Abroad is not in the agency's plan; the menu items show the lock. */
export const Default: Story = { render: () => <P.Default /> };
