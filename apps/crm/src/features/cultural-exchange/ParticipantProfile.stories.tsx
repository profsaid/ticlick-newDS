import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/ParticipantProfile';

export default { title: 'Pages/Cultural Exchange/Participant Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#profile` — `pgProfile`: Omar Khaled #12699 (Travel in Turkey), Current Stage Profile, Application tab. */
export const Default: Story = { render: () => <P.Default /> };
/** Stages tab selected. */
export const StagesTabSelected: Story = { render: () => <P.StagesTabSelected /> };
