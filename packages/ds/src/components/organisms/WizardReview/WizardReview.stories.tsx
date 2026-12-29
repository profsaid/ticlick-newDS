import type { Meta, StoryObj } from '@storybook/react';
import { ReviewCard, ReviewList, ReviewRow, WizardReview } from './WizardReview';

const meta: Meta<typeof WizardReview> = { title: 'Organisms/WizardReview', component: WizardReview, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof WizardReview>;
const next = ['Students can see this program in the Student Portal.', 'They can apply as soon as it is published.', 'You can still edit it later.'];
export const Ready: Story = { args: { next, summary: <><ReviewCard title="Program Info" onEdit={() => undefined}><ReviewRow label="Name">Work and Travel 2027</ReviewRow></ReviewCard><ReviewCard title="Stages" count="1" onEdit={() => undefined}><ReviewList items={[['1. Registration', '3 rules']]} /></ReviewCard></> } };
export const Problems: Story = { args: { next, issues: [{ level: 'err', step: 'Program Info', text: 'Program name is missing' }, { level: 'warn', step: 'Documents', text: 'No documents requested' }], failed: true } };
export const Changes: Story = { args: { next, live: true, changes: [['Program Info', 'Description edited'], ['Stages', 'Stage "Travel" added']] } };
