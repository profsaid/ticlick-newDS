import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/ParticipantProfile';

export default { title: 'Pages/Cultural Exchange/Participant Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#profile` — `pgProfile` (v1.1.0): status tag after the program, the 12 live tabs, Next Follow Up, Application tab with its head. */
export const Default: Story = { render: () => <P.Default /> };
/** Stages tab selected. */
export const StagesTabSelected: Story = { render: () => <P.StagesTabSelected /> };
/** Completed in this program. */
export const Completed: Story = { render: () => <P.Completed /> };
/** Exited (Withdrawn · Stopped responding). */
export const Exited: Story = { render: () => <P.Exited /> };
/** Active with a withdrawal request from the Student Portal. */
export const WithdrawalRequested: Story = { render: () => <P.WithdrawalRequested /> };
