import type { Meta, StoryObj } from '@storybook/react';
import { StartApplicationDialog } from './StartApplicationDialog';

const meta = {
  title: 'Study Abroad/StartApplicationDialog',
  component: StartApplicationDialog,
  args: { subject: 'MSc Mechanical Engineering · Technical University of Munich', inline: true, open: true },
} satisfies Meta<typeof StartApplicationDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const ParticipantChosen: Story = { name: 'Participant and intake chosen', args: { participant: 'Saeed Gamal', intake: 'October 2027', eligibility: { k: 'meets', label: 'Meets requirements' } } };
export const WithErrors: Story = { name: 'With errors', args: { errors: { s: 'Choose a participant.', i: 'Choose an intake.' } } };
export const NoOpenIntake: Story = { name: 'No open intake', args: { hasOpenIntake: false } };
