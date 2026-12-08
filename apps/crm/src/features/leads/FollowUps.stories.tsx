import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/FollowUps';

export default { title: 'Pages/Leads/Follow-ups', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#leads/follow-ups` — `pgFollow`, Unresolved tab: the prototype's first 25 follow-ups. */
export const Default: Story = { render: () => <P.Default /> };
