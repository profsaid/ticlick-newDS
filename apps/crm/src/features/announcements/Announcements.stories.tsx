import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Announcements';

export default { title: 'Pages/Admin/Announcements', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#announcements` — `pgAnnouncements`: four sample announcements. */
export const Default: Story = { render: () => <P.Default /> };
