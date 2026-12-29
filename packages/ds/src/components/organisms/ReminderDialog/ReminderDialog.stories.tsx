import type { Meta, StoryObj } from '@storybook/react';
import { ReminderDialog } from './ReminderDialog';

const meta: Meta<typeof ReminderDialog> = { title: 'Organisms/ReminderDialog', component: ReminderDialog, argTypes: { onSave: { action: 'save' }, onClose: { action: 'close' } } };
export default meta;
export const RuleReminder: StoryObj<typeof ReminderDialog> = { args: { rule: { name: 'Agreement', type: 'Date', icon: 'calendar' } } };
export const StageReminderPush: StoryObj<typeof ReminderDialog> = { args: { stage: 'Language', value: { name: 'Push documents', ch: 'Push Notification', tpl: 'push_documents', days: '2', mode: 'stage' } } };
