import type { Meta, StoryObj } from '@storybook/react';
import { DocumentViewer } from './DocumentViewer';
import type { ViewerDocument, ViewerParticipant } from './DocumentViewer';

const OMAR: ViewerParticipant = { id: 'PX0', name: 'Omar Khaled', code: '#12699', program: 'Travel in Turkey', stage: 'Profile' };
const LINA: ViewerParticipant = { id: 'PX1', name: 'Lina Mostafa', code: '#12698', program: 'Travel in Turkey', stage: 'Profile' };

const DOCS: ViewerDocument[] = [
  { name: 'Passport', status: 'Approved', at: '14 Nov 2026', okBy: 'Saeed Gamal', by: 'Saad Mohamed' },
  { name: 'Photo', status: 'Rejected', at: '21 Nov 2026', why: 'Expired passport' },
  { name: 'CV', status: 'Approved', at: '12 Nov 2026', okBy: 'Saeed Gamal' },
  { name: 'Bank Statement', status: 'Not uploaded' },
  { name: 'Medical Certificate', status: 'Approved', at: '10 Nov 2026', okBy: 'Saeed Gamal' },
];
const PENDING: ViewerDocument[] = [
  { name: 'Passport', status: 'Pending', at: '23 Nov 2026' },
  { name: 'Photo', status: 'Not uploaded' },
  { name: 'CV', status: 'Pending', at: '21 Nov 2026', by: 'Saad Mohamed' },
  { name: 'Bank Statement', status: 'Approved', at: '11 Nov 2026', okBy: 'Saeed Gamal' },
  { name: 'Medical Certificate', status: 'Rejected', at: '21 Nov 2026', why: 'Expired passport' },
];
const PROVIDED: ViewerDocument[] = [
  { name: 'Flight ticket', status: 'Visible', at: '24 Nov 2026', by: 'Saad Mohamed' },
  { name: 'Contract', status: 'Internal', at: '20 Nov 2026', by: 'Aya Alaa' },
  { name: 'Visa guide', status: 'Not uploaded' },
];

const meta = {
  title: 'Organisms/DocumentViewer',
  component: DocumentViewer,
  parameters: { layout: 'fullscreen' },
  args: { participant: OMAR, documents: DOCS, inline: true, inlineHeight: 800 },
  argTypes: {
    provided: { control: 'boolean' },
    current: { control: 'text' },
    reject: { control: 'boolean' },
    zoom: { control: { type: 'number', min: 50, max: 200, step: 25 } },
    rotation: { control: { type: 'number', min: 0, max: 270, step: 90 } },
    page: { control: 'number' },
    loading: { control: 'boolean' },
    showPrevious: { control: 'boolean' },
    reason: { control: 'text' },
    participant: { control: 'object' },
    documents: { control: 'object' },
    inline: { control: 'boolean' },
  },
} satisfies Meta<typeof DocumentViewer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Approved PDF: toolbar, page, file details, history; footer "Revoke approval" + Close. */
export const Approved: Story = { args: { current: 'Passport' } };
/** Waiting for review: Reject, Approve & next, Approve (shortcuts A and R). */
export const Pending: Story = { args: { participant: LINA, documents: PENDING, current: 'Passport' } };
/** The last pending document: no "Approve & next". */
export const PendingLast: Story = { args: { participant: LINA, documents: PENDING, current: 'CV' } };
/** Rejected photo: dimmed image, red reason box, Upload for them / Send reminder. */
export const Rejected: Story = { args: { current: 'Photo' } };
/** Not uploaded and no reminder yet: empty canvas, "Upload for them" + "Send reminder". */
export const NotUploaded: Story = { args: { current: 'Bank Statement' } };
/** A reminder was sent (Notified): "Send again". */
export const Notified: Story = { args: { current: 'Bank Statement', documents: DOCS.map((d) => (d.name === 'Bank Statement' ? { ...d, rem: '16 Nov 2026' } : d)) } };
/** Second upload after a rejection: v2 badge, "Previous version was rejected", View previous version. */
export const SecondVersion: Story = { args: { participant: LINA, current: 'Passport', documents: PENDING.map((d) => (d.name === 'Passport' ? { ...d, ver: 2, prevWhy: 'Photo is blurry', prevAt: '18 Nov 2026' } : d)) } };
/** Toggle on: the earlier, rejected file with its caption. */
export const PreviousVersion: Story = { args: { participant: LINA, current: 'Passport', showPrevious: true, documents: PENDING.map((d) => (d.name === 'Passport' ? { ...d, ver: 2, prevWhy: 'Photo is blurry', prevAt: '18 Nov 2026' } : d)) } };
/** Multi-page PDF with the page buttons; zoom and rotate keep their state. */
export const ZoomedAndRotated: Story = { args: { current: 'CV', zoom: 125, rotation: 90 } };
/** Loading skeleton shown for a moment after a document opens. */
export const Loading: Story = { args: { participant: LINA, documents: PENDING, current: 'Passport', loading: true } };
/** Reject pressed on a pending document: reason chips write into the box, one line per reason. */
export const RejectingPending: Story = { args: { participant: LINA, documents: PENDING, current: 'Passport', reject: true, reason: 'Blurry or unreadable\nThe photo is cropped' } };
/** Revoking an approval: other heading, footer "Revoke and reject". */
export const RevokingApproval: Story = { args: { current: 'Passport', reject: true } };
/** Documents the admin provides: visible to the student. */
export const ProvidedVisible: Story = { args: { documents: PROVIDED, provided: true, current: 'Flight ticket' } };
/** Provided document kept internal: "Show to Omar". */
export const ProvidedInternal: Story = { args: { documents: PROVIDED, provided: true, current: 'Contract' } };
/** A provided document with no file yet. */
export const ProvidedEmpty: Story = { args: { documents: PROVIDED, provided: true, current: 'Visa guide' } };
