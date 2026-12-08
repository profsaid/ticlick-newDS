import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CeApplications';

export default { title: 'Pages/Cultural Exchange/Applications', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#applications` — `pgCeApps` (7 Dec: back to the 2 Dec columns — Participant, Email, Phone Number, Assigned to, Partner, Age, Stage, Applications Status with the progress ring, Applications Age, Notes, Labels, Enrolled Date, Arrival Flight, Return Flight, Actions; Nationality is hidden by default; 25 sample rows); the stat cards are hidden until the status-bar toggle is pressed. */
export const Default: Story = { render: () => <P.Default /> };
