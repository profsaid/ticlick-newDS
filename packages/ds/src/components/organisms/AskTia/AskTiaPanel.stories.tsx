import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AskTiaPanel, TiaHeader, TIA_DEFAULT_WIDTH } from './AskTiaPanel';
import { TiaComposer, TiaContextChip } from './AskTiaComposer';
import { TiaEmptyState } from './AskTiaViews';
import { AskTiaMessage, TiaText, TiaUserBubble } from './AskTiaMessages';
import { TiaSettingsView } from './AskTiaViews';
import { TiaAskSheet, TiaFileCard } from './AskTiaSheet';
import { TiaGlow } from './AskTiaViews';

const meta = { title: 'Organisms/AskTia/Panel', component: AskTiaPanel, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof AskTiaPanel>;
export default meta;
type Story = StoryObj;

const Frame = ({ children }: { children: React.ReactNode }) => <div className="flex justify-end bg-app-bg" style={{ height: 720 }}><div className="flex-1" />{children}</div>;
const footer = (busy = false) => <TiaComposer value="" onChange={() => undefined} onSend={() => undefined} busy={busy} hints={['Summary for today…']} commands={['Summary for today']} />;

/** Empty state: 3D Tia (the still image when WebGL is missing), typed greeting, chips. Drag the divider to resize; double-click resets; arrow keys / Home with the divider focused. */
export const Empty: Story = {
  render: () => {
    const [w, setW] = useState(TIA_DEFAULT_WIDTH);
    return <Frame><AskTiaPanel width={w} onWidthChange={setW} header={<TiaHeader />} footer={footer()}><TiaEmptyState chips={['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Add Task', 'Add Invoice']} hero3d={false} /></AskTiaPanel></Frame>;
  },
};
/** Tia is working: the light travels along the divider, the composer border runs faster, the send button is the stop button. */
export const Busy: Story = {
  render: () => (
    <Frame><AskTiaPanel busy phase="searching" header={<TiaHeader />} footer={footer(true)}>
      <TiaUserBubble fly={false}>Summary for today</TiaUserBubble>
      <AskTiaMessage phase="working" status="Looking through your leads…" />
    </AskTiaPanel></Frame>
  ),
};
/** On a lead profile the footer carries the context chip. */
export const WithContext: Story = {
  render: () => (
    <Frame><AskTiaPanel header={<TiaHeader />} hint="Listening for “Hey Tia”" footer={<TiaComposer value="" onChange={() => undefined} onSend={() => undefined} context={<TiaContextChip>Omar Khaled · #9847253</TiaContextChip>} />}>
      <AskTiaMessage phase="done" steps={['Reading the lead']}><TiaText>Opened <b>Omar Khaled</b> for you.</TiaText></AskTiaMessage>
    </AskTiaPanel></Frame>
  ),
};
/** The resize tooltip card ("Close Esc · Resize Drag · Reset Double Click"); it shows after hovering the divider for 350 ms. */
export const ResizeTooltip: Story = {
  render: () => <Frame><AskTiaPanel header={<TiaHeader />} footer={footer()} /></Frame>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('.tx-rz')?.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true })); await new Promise((r) => setTimeout(r, 500)); },
};
/** Header forms. */
export const Headers: Story = {
  render: () => <div className="grid gap-2 w-[396px]">{(['chat', 'history', 'sheet'] as const).map((v) => <div key={v} className="tx-th tia" style={{ height: 80, display: 'flex', alignItems: 'center', border: '1px solid var(--c-primary-200)' }}><TiaHeader view={v} title="Settings" /></div>)}</div>,
};
/** A menu view (Settings): sheet mode, no composer. Switch `viewKey` in your own story to see the rise / slide-down / cross-fade. */
export const SettingsSheet: Story = {
  render: () => (
    <Frame><AskTiaPanel sheet viewKey="settings" header={<TiaHeader view="sheet" title="Settings" />} footer={null}>
      <TiaSettingsView items={[{ id: 'a', label: '“Hey Tia” voice commands', hint: 'Say “Hey Tia” to open and ask', on: true, onToggle: () => undefined }, { id: 'b', label: 'Read replies aloud', hint: 'Tia speaks her answers', on: false, onToggle: () => undefined }, { id: 'c', label: 'Sound effects', hint: 'Soft sounds for actions', on: true, onToggle: () => undefined }]} />
    </AskTiaPanel></Frame>
  ),
};
/** Tia asks a question: the sheet replaces the box (1–9 to pick, ↑↓, Esc). */
export const Asking: Story = {
  render: () => (
    <Frame><AskTiaPanel header={<TiaHeader />} footer={<TiaComposer value="" onChange={() => undefined} onSend={() => undefined} sheet={<TiaAskSheet questions={[{ q: 'Is it online or onsite?', opts: ['Online', 'Onsite'] }, { q: 'Who is the appointment with?', opts: ['Omar Khaled', 'Hana Khaled'] }]} onDone={() => undefined} onCancel={() => undefined} />} />}>
      <TiaUserBubble fly={false}>Add Appointment</TiaUserBubble>
    </AskTiaPanel></Frame>
  ),
};
/** Attach PDF states above the box. */
export const AttachedPdf: Story = {
  render: () => (
    <Frame><AskTiaPanel header={<TiaHeader />} footer={<TiaComposer value="" onChange={() => undefined} onSend={() => undefined} file={<TiaFileCard name="passport-scan.pdf" state="up" progress={51} message="Uploading… 51%" />} />} /></Frame>
  ),
};
export const AttachedPdfFailed: Story = {
  render: () => <Frame><AskTiaPanel header={<TiaHeader />} footer={<TiaComposer value="" onChange={() => undefined} onSend={() => undefined} file={<TiaFileCard name="error.pdf" state="fail" message="Upload failed — check your connection and try again" />} />} /></Frame>,
};
/** The light around the Tia box while she listens or works. */
export const WithGlow: Story = {
  render: () => <Frame><AskTiaPanel header={<TiaHeader />} footer={footer()} glow={<TiaGlow on />} /></Frame>,
};
