import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AskTiaPanel, type AskTiaPanelProps } from './AskTiaPanel';
import { TiaComposer } from './TiaComposer';
import { TiaHeader } from './TiaHeader';
import { TiaEdgeGlow, TiaPeek, TiaSelectionPill } from './TiaOverlays';
import { TiaResizeDivider } from './TiaResizeDivider';
import { TiaRing, TiaHero } from './TiaRing';
import { TiaConfirmCard, TiaDone, TiaErrorBox, TiaLeadForm, TiaMini, TiaMuted, TiaRecord, TiaStats } from './TiaBlocks';
import * as S from './samples';

/** The docked assistant, one story per state (v1.2.0). Every story is pinned to the reduced-motion look so a screenshot is stable; "Reduced motion" says what that changes. */
const meta = {
  title: 'Organisms/AskTia',
  component: AskTiaPanel,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div data-tia-static style={{ height: 982, width: 396, marginLeft: 16, background: 'var(--c-white)' }}><Story /></div>],
  args: { view: 'empty', chips: S.GENERAL_CHIPS, commands: S.COMMANDS, chats: S.CHATS, reduced: true },
} satisfies Meta<typeof AskTiaPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
const chat = (messages: AskTiaPanelProps['messages'], more: Partial<AskTiaPanelProps> = {}): Story => ({ args: { view: 'chat', messages, ...more } });
const LEAD_CTX = { label: 'Omar Khaled · #9847253' };

/* ---- first screen ---- */
/** Greeting, Tia and the general suggestions. */
export const Greeting: Story = {};
/** On a lead's page: the suggestions are about that lead and the chip shows the lead. */
export const GreetingLeadContext: Story = { args: { chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS, context: LEAD_CTX } };
/** With rows selected in Leads. */
export const GreetingSelectedRows: Story = { args: { chips: S.SELECTED_CHIPS, commands: S.SELECTED_CHIPS, context: { label: '3 selected leads' } } };
/** Typing in the composer: the mic turns into the send button. */
export const GreetingTyping: Story = { args: { value: 'Which leads are Qualified?' } };

/* ---- working ---- */
/** Busy with steps: the ring spins, the status shimmers with the step, the light runs on the divider and round the composer, the send button is Stop. */
export const BusySteps: Story = chat(S.BUSY, { busy: 'searching' });
/** The sources she checked, opened. */
export const AnswerStepsOpen: Story = chat(S.STEPS_OPEN);

/* ---- answers ---- */
export const AnswerSummary: Story = chat(S.SUMMARY);
export const AnswerLeadList: Story = chat(S.QUALIFIED);
export const AnswerOverdue: Story = chat(S.OVERDUE);
export const AnswerLeadRecord: Story = chat(S.LEAD_SUMMARY, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
export const AnswerDraft: Story = chat(S.DRAFT, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });

/* ---- changes: confirm → done → undo ---- */
/** Confirm card: nothing changes before OK; the fields can be edited and dropdowns opened. */
export const ConfirmCard: Story = chat(S.EXPORT_CONFIRM);
export const ConfirmCardNote: Story = chat(S.NOTE_CONFIRM, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
/** Confirmed: both buttons off, "Saving…", the composer shows Stop. */
export const ConfirmSaving: Story = chat(S.NOTE_SAVING, { context: LEAD_CTX, busy: 'doing', chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
/** Done, with Undo. */
export const SuccessUndo: Story = chat(S.NOTE_DONE, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
export const Undone: Story = chat(S.UNDONE, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
export const Cancelled: Story = chat(S.CANCELLED, { context: LEAD_CTX, chips: S.LEAD_CHIPS, commands: S.LEAD_COMMANDS });
/** Add Lead: the form (name and email required). */
export const LeadForm: Story = chat(S.LEAD_FORM, { autoFocus: false });
export const LeadFormErrors: Story = chat(S.LEAD_FORM_ERRORS, { autoFocus: false });

/* ---- failures ---- */
export const ErrorRetry: Story = chat(S.ERROR, { error: true });
export const Stopped: Story = chat(S.STOPPED);

/* ---- other screens ---- */
export const History: Story = { args: { view: 'history' } };
export const HistoryNoMatch: Story = { args: { view: 'history', historyQuery: 'zzz' } };
export const KnowledgeBaseEmpty: Story = { args: { view: 'kb' } };
export const KnowledgeBaseForm: Story = { args: { view: 'kbnew' } };
export const KnowledgeBaseNameError: Story = { args: { view: 'kbnew', nameError: true } };

/* ---- voice ---- */
/** Tia's voice on (she reads her replies aloud); default is off. */
export const VoiceOn: Story = { args: { voice: true, hint: 'Tia will read her replies aloud', autoFocus: false } };
/** "Hey Tia" on: green dot on the mic, "Listening for Hey Tia" under the greeting. */
export const HeyTiaOn: Story = { args: { mic: true, autoFocus: false } };
/** The mic of the composer is dictating: live waveform, the mic is purple and pulses. */
export const Recording: Story = { args: { recording: true, value: 'Show me' } };

/* ---- composer ---- */
/** "/" opens the command list (arrows, Enter or Tab pick; Esc closes). */
export const SlashCommands: Story = { args: { value: '/' } };
export const SlashCommandsFiltered: Story = { args: { value: '/over' } };
export const SlashNoMatch: Story = { args: { value: '/zzz' } };

/* ---- size and motion ---- */
/** The narrowest the panel goes: 340 px. */
export const NarrowWidth: Story = {
  args: { width: 340, view: 'chat', messages: S.SUMMARY },
  decorators: [(Story) => <div data-tia-static style={{ height: 982, width: 340, marginLeft: 16 }}><Story /></div>],
};
/** The widest: 640 px. */
export const WideWidth: Story = {
  args: { width: 640, view: 'chat', messages: S.QUALIFIED },
  decorators: [(Story) => <div data-tia-static style={{ height: 982, width: 640, marginLeft: 16 }}><Story /></div>],
};
/** Reduced motion (the browser setting `prefers-reduced-motion`): no typing, no travelling light, no spins, no slide-in; the greeting is shown whole and the hints do not rotate. */
export const ReducedMotion: Story = { args: { reduced: true } };
/** Motion on (the default for a visitor): the greeting types, the chips rise one by one, the hints rotate every 3.4 s. */
export const MotionOn: Story = { args: { reduced: false } };

/* ---- the pieces ---- */
const Box = ({ children, w = 396 }: { children: React.ReactNode; w?: number }) => <div data-tia-static id="tia" style={{ width: w, padding: 16, height: 'auto', display: 'grid', gap: 14, animation: 'none' }}>{children}</div>;
type Piece = StoryObj;
export const PieceHeader: Piece = { render: () => <div data-tia-static id="tia" style={{ width: 396, height: 'auto' }}><TiaHeader view="empty" mic voice /></div>, parameters: { layout: 'padded' } };
export const PieceHeaderHistory: Piece = { render: () => <div data-tia-static id="tia" style={{ width: 396, height: 'auto' }}><TiaHeader view="history" /></div>, parameters: { layout: 'padded' } };
export const PieceHeaderKnowledge: Piece = { render: () => <div data-tia-static id="tia" style={{ width: 396, height: 'auto' }}><TiaHeader view="kbnew" /></div>, parameters: { layout: 'padded' } };
export const PieceRings: Piece = { render: () => <div data-tia-static id="tia" style={{ display: 'flex', gap: 16, alignItems: 'center', height: 'auto', width: 'auto' }}><TiaRing /><TiaRing live /><TiaRing speak /><TiaHero /></div>, parameters: { layout: 'padded' } };
export const PieceStats: Piece = { render: () => <Box><TiaStats items={[{ value: 10, label: 'New leads since yesterday', action: { kind: 'go', to: 'leads' } }, { value: 107, label: 'Overdue follow-ups', warn: true, action: { kind: 'run', text: 'x' } }]} /></Box>, parameters: { layout: 'padded' } };
export const PieceMini: Piece = { render: () => <Box><TiaMini title="Possible duplicate" small="1" head={['Lead', 'Status', 'Assigned to']} rows={[{ openId: 'L0', cells: [{ kind: 'nm', text: 'Omar Khaled' }, { kind: 'pill', text: 'No Answer' }, { text: 'Saad Mohamed' }] }]} /></Box>, parameters: { layout: 'padded' } };
export const PieceRecord: Piece = { render: () => <Box><TiaRecord title="Lead" small="#9847253" rows={[['Email', 'omar.khaled@mail.com'], ['Status', '—']]} gaps={['No follow-up date', 'No rank']} /></Box>, parameters: { layout: 'padded' } };
export const PieceConfirm: Piece = { render: () => <Box><TiaConfirmCard id="note" title="Add note — Omar Khaled" fields={[{ type: 'textarea', name: 'note', label: 'Note', value: 'Reviewed today.' }]} /></Box>, parameters: { layout: 'padded' } };
export const PieceFollowUpConfirm: Piece = { render: () => <Box><TiaConfirmCard id="fu" title="Set follow-up — Omar Khaled" fields={[{ type: 'date', name: 'd', label: 'Follow-up date', value: '2026-12-10' }, { type: 'select', name: 'ch', label: 'Channel', value: 'WhatsApp', options: ['WhatsApp', 'Call', 'Email'] }]} /></Box>, parameters: { layout: 'padded' } };
export const PieceLeadForm: Piece = { render: () => <Box><TiaLeadForm id="l" fields={[{ type: 'text', name: 'n', label: 'Full name', value: '', required: true }]} errors={{ n: 'Enter the full name' }} /></Box>, parameters: { layout: 'padded' } };
export const PieceDoneRows: Piece = { render: () => <Box><TiaDone html="2 leads assigned to Aya Alaa" undo /><TiaDone html="Lead created · #9848099" open /><TiaMuted tag="Sent" text="Rana Samir · rana@mail.com" /><TiaErrorBox text="I couldn't reach your leads right now. Nothing was changed." retry="Summary for today" /></Box>, parameters: { layout: 'padded' } };
export const PieceComposer: Piece = {
  render: () => { const [v, setV] = useState(''); return <div data-tia-static id="tia" style={{ width: 396, height: 'auto' }}><TiaComposer value={v} onValueChange={setV} commands={S.COMMANDS} reduced /></div>; },
  parameters: { layout: 'padded' },
};
export const PieceComposerBusy: Piece = { render: () => <div data-tia-static id="tia" style={{ width: 396, height: 'auto' }}><TiaComposer value="" busy="thinking" commands={S.COMMANDS} reduced /></div>, parameters: { layout: 'padded' } };
export const PieceDivider: Piece = { render: () => <div data-tia-static id="tia" className="busy" data-phase="searching" style={{ width: 396, height: 300, background: 'var(--c-white)' }}><TiaResizeDivider width={396} tipOpen /></div>, parameters: { layout: 'padded' } };
export const PiecePeek: Piece = { render: () => <div data-tia-static style={{ height: 160 }}><TiaPeek count={107} /></div>, parameters: { layout: 'fullscreen' } };
export const PieceSelectionPill: Piece = { render: () => <div data-tia-static style={{ padding: 24 }}><TiaSelectionPill count={3} inline /></div>, parameters: { layout: 'padded' } };
export const PieceEdgeGlowListening: Piece = { render: () => <div data-tia-static><TiaEdgeGlow state="listen" level={0.3} /></div>, parameters: { layout: 'fullscreen' } };
export const PieceEdgeGlowReplying: Piece = { render: () => <div data-tia-static><TiaEdgeGlow state="reply" level={0.55} /></div>, parameters: { layout: 'fullscreen' } };
