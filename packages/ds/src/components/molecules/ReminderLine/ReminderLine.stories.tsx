import type { Meta, StoryObj } from '@storybook/react';
import { ReminderLine } from './ReminderLine';

const meta: Meta<typeof ReminderLine> = { title: 'Molecules/ReminderLine', component: ReminderLine };
export default meta;
export const RuleReminder: StoryObj<typeof ReminderLine> = { args: { ruleType: 'Date', reminder: { name: 'Add your flight details', ch: 'WhatsApp', tpl: 'travel_reminder', days: '2', mode: 'date', when: 'Before' } } };
export const StageReminder: StoryObj<typeof ReminderLine> = { args: { reminder: { ch: 'Push Notification', tpl: 'push_documents', days: '0', mode: 'stage' } } };
