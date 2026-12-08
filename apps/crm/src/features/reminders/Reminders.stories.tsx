import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Reminders';

export default { title: 'Pages/Admin/Reminders', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#reminders` — `pgReminders`, Overview tab: four cards, failed-reminders alert and three channel charts. */
export const Overview_: Story = { name: 'Overview', render: () => <P.Overview_ /> };
/** All reminders tab: Automated / Bulk pills and the reminders table. */
export const AllRemindersTab: Story = { name: 'All reminders', render: () => <P.AllRemindersTab /> };
/** Templates tab: filter, Create Template and the template cards. */
export const TemplatesTab: Story = { name: 'Templates', render: () => <P.TemplatesTab /> };
