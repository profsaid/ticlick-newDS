import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/StudentProfile';

export default { title: 'Pages/Study Abroad/Student Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/profile` — `pgProfile` (Study Abroad): Omar Khaled #APP-2610125, approved application with Documents and School applications side cards. */
export const Default: Story = { render: () => <P.Default /> };
