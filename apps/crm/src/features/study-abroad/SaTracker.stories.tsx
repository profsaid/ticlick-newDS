import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaTracker';

export default { title: 'Pages/Study Abroad/Tracker', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/tracker` — `trackPage` for Study Abroad: stage tabs, 25 students. */
export const Default: Story = { render: () => <P.Default /> };
