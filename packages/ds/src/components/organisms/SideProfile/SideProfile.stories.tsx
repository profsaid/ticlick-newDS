import type { Meta, StoryObj } from '@storybook/react';
import { SideProfile } from './SideProfile';
import type { SideProfileProps } from './SideProfile';
import { leadCards, participantCards } from './sections';
import type { LeadCardsData } from './sections';
import { LEAD_L2, LEAD_L3, LEAD_L9, PARTICIPANT_PX0, PARTICIPANT_PX13 } from './samples';

type Sample = { header: typeof LEAD_L2.header; cards: LeadCardsData };
const lead = (s: Sample, total = 1385): SideProfileProps => ({
  kind: 'lead', name: s.header.name, code: s.header.code, email: s.header.email, phone: s.header.phone, assigned: s.header.assigned, source: s.header.source, lead: s.header.lead,
  position: s.header.position, total, cards: leadCards(s.cards),
});
const pax = (s: typeof PARTICIPANT_PX13 | typeof PARTICIPANT_PX0, total = 3396): SideProfileProps => ({
  kind: 'participant', name: s.header.name, code: s.header.code, email: s.header.email, phone: s.header.phone, assigned: s.header.assigned, partner: s.header.partner,
  participant: { program: s.header.program, stage: s.header.stage, stageEditable: true }, position: s.header.position, total, cards: participantCards(s.cards),
});

const meta = {
  title: 'Organisms/SideProfile',
  component: SideProfile,
  parameters: { layout: 'fullscreen' },
  args: lead(LEAD_L2),
  argTypes: {
    kind: { control: 'select', options: ['lead', 'participant'] },
    name: { control: 'text' }, code: { control: 'text' }, email: { control: 'text' }, phone: { control: 'text' }, assigned: { control: 'text' },
    source: { control: 'text' }, partner: { control: 'text' }, participantStatus: { control: 'select', options: ['Active', 'Canceled', 'Withdrawal'] },
    position: { control: 'number' }, total: { control: 'number' }, enrolledPrograms: { control: 'number' }, chatOpen: { control: 'boolean' },
    setup: { control: 'boolean' }, inlineHeight: { control: 'number' }, hidden: { control: 'object' }, order: { control: 'object' },
    cards: { control: false }, lead: { control: 'object' }, participant: { control: 'object' }, leadOf: { control: 'object' }, programs: { control: 'object' },
    currentProgramId: { control: 'text' },
    onNav: { control: false }, onSetupChange: { control: false }, onOrderChange: { control: false }, onHiddenChange: { control: false }, onOpenFull: { control: false },
    onClose: { control: false }, onOpenCard: { control: false }, onSendMessage: { control: false }, onEnroll: { control: false }, onProgramSelect: { control: false },
    onAssignedChange: { control: false }, onOpenLeadField: { control: false }, onOpenStage: { control: false }, onCopy: { control: false },
  },
} satisfies Meta<typeof SideProfile>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A lead from the Leads table: Status • Rank, e-mail, phone, Assigned to, Source; Send message · Open full profile · Enroll; the eight lead cards. */
export const Lead: Story = {};
/** A lead with a screening interview (date, time, type, link, interviewer), a next follow-up strip and notes. */
export const LeadWithInterviewAndFollowUp: Story = { args: lead(LEAD_L9) };
/** A lead with no university: "No university added" and "+ Add university". */
export const LeadNoUniversity: Story = { args: lead(LEAD_L3) };
/** Enroll shows how many programs the person is already enrolled in. */
export const LeadEnrolledInPrograms: Story = { args: { ...lead(LEAD_L2), enrolledPrograms: 2 } };
/** Send message pressed: the chat panel is open for this record. */
export const ChatOpen: Story = { args: { ...lead(LEAD_L2), chatOpen: true } };
/** Assigned to is empty: "Unassigned" in grey. */
export const Unassigned: Story = { args: { ...lead(LEAD_L2), assigned: null } };
/** First record: Previous is disabled. */
export const FirstRecord: Story = { args: { ...lead(LEAD_L2), position: 1 } };
/** Last record: Next is disabled. */
export const LastRecord: Story = { args: { ...lead(LEAD_L2), position: 1385 } };

/** A participant of one program: program • stage, Partner, no Enroll button, the twelve participant cards. */
export const Participant: Story = { args: pax(PARTICIPANT_PX13) };
/** A participant who came from a lead (enrolled in 2 programs): program tags on top and the lead Status • Rank row under the program line. */
export const ParticipantFromLead: Story = {
  args: { ...pax(PARTICIPANT_PX0, 1385), participant: { program: 'Travel in Turkey', stage: 'Profile', stageEditable: true }, leadOf: PARTICIPANT_PX0.header.leadOf, programs: PARTICIPANT_PX0.programs, currentProgramId: 'PX0' },
};
/** More than 4 programs: the first 4 are tags, the rest sit behind "+n more" (the chosen one always stays visible). */
export const ProgramTagsWithMore: Story = {
  args: {
    ...pax(PARTICIPANT_PX0, 1385), participant: { program: 'Travel in Turkey', stage: 'Profile', stageEditable: true }, leadOf: PARTICIPANT_PX0.header.leadOf, currentProgramId: 'P5',
    programs: ['Travel in Turkey', 'Engineering in Germany', 'WT USA', 'Au Pair USA', 'Hospitality in Dubai', 'Law in Ireland'].map((label, i) => ({ id: `P${i}`, label })),
  },
};
/** A participant who is not Active shows the status beside the name. */
export const ParticipantWithdrawal: Story = { args: { ...pax(PARTICIPANT_PX13), participantStatus: 'Withdrawal' } };
/** Panel settings: the cards collapse to their titles with a drag handle and an eye; Done replaces the settings and expand buttons. */
export const Settings: Story = { args: { ...lead(LEAD_L2), setup: true } };
/** Settings with a card hidden: dashed and faded. */
export const SettingsHiddenCard: Story = { args: { ...lead(LEAD_L2), setup: true, hidden: ['Application', 'Majors Interested'] } };
/** The same hidden cards outside settings: they are not drawn. */
export const CardsHidden: Story = { args: { ...lead(LEAD_L2), hidden: ['Application', 'Majors Interested'] } };
/** Every card hidden: the empty message. */
export const AllCardsHidden: Story = { args: { ...lead(LEAD_L2), hidden: lead(LEAD_L2).cards.map((c) => c.name) } };
/** Drawn in the page flow (docs): fixed height instead of the window's right edge. */
export const InlineInDocs: Story = { parameters: { layout: 'padded' }, args: { ...lead(LEAD_L2), inlineHeight: 640 } };

/* Full-height variants: the whole card list without scrolling (used to check every card against the prototype). */
const FULL = 2400;
/** Every lead card at full height. */
export const LeadFullHeight: Story = { args: { ...lead(LEAD_L2), inlineHeight: FULL } };
/** Lead with interview, follow-up and notes at full height. */
export const LeadWithInterviewFullHeight: Story = { args: { ...lead(LEAD_L9), inlineHeight: FULL } };
/** Lead without a university at full height. */
export const LeadNoUniversityFullHeight: Story = { args: { ...lead(LEAD_L3), inlineHeight: FULL } };
/** Every participant card at full height. */
export const ParticipantFullHeight: Story = { args: { ...pax(PARTICIPANT_PX13), inlineHeight: FULL } };
/** Participant from a lead, mostly empty cards, at full height. */
export const ParticipantFromLeadFullHeight: Story = {
  args: { ...pax(PARTICIPANT_PX0, 1385), participant: { program: 'Travel in Turkey', stage: 'Profile', stageEditable: true }, leadOf: PARTICIPANT_PX0.header.leadOf, programs: PARTICIPANT_PX0.programs, currentProgramId: 'PX0', inlineHeight: FULL },
};
