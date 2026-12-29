import type { Meta, StoryObj } from '@storybook/react';
import { RecordVisaDialog, UnlockVisaDialog, VisaReceivedDialog } from './VisaDialogs';
import { VisaSection } from './VisaSection';

const meta: Meta = { title: 'Organisms/VisaDialogs' };
export default meta;
const no = () => {};

export const Unlock: StoryObj = { render: () => <UnlockVisaDialog inline name="Omar Saleh" onBack={no} onUnlock={no} onSchedule={no} /> };
export const Record: StoryObj = { render: () => <RecordVisaDialog inline name="Omar Saleh" program="Travel in Turkey" inVisa stage="Visa" onSave={no} onClose={no} /> };
export const Received: StoryObj = { render: () => <VisaReceivedDialog inline name="Omar Saleh" program="Travel in Turkey" interviewDate="2026-11-28" onSave={no} onClose={no} /> };
export const SectionLocked: StoryObj = { render: () => <div className="w-[420px] p-4 flex flex-col"><VisaSection record={{ open: false, vints: [], notes: [] }} /></div> };
export const SectionRefused: StoryObj = { render: () => <div className="w-[420px] p-4 flex flex-col"><VisaSection record={{ open: true, vints: [{ id: 'a', date: '2026-11-28', time: '12:00', res: 'Refused' }], notes: [] }} /></div> };
