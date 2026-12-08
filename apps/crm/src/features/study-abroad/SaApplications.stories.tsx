import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaApplications';

export default { title: 'Pages/Study Abroad/Applications', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/applications` — `pgSaApps`: status tabs with counts, 25 sample students. */
export const Default: Story = { render: () => <P.Default /> };
