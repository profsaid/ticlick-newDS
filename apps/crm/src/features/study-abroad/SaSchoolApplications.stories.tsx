import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaSchoolApplications';

export default { title: 'Pages/Study Abroad/Schools Applications', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/school-applications` — `pgSaSch`: school applications with next action. */
export const Default: Story = { render: () => <P.Default /> };
