import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { DocumentsTab } from './DocumentsTab';
import type { DocumentsTabItem } from './DocumentsTab';

const meta: Meta<typeof DocumentsTab> = {
  title: 'Organisms/DocumentsTab',
  component: DocumentsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof DocumentsTab>;

const REQ: DocumentsTabItem[] = [
  { id: 'd1', kind: 'required', name: 'Passport', status: 'Pending', at: '17 Nov 2026' },
  { id: 'd2', kind: 'required', name: 'Photo', status: 'Not uploaded' },
  { id: 'd3', kind: 'required', name: 'CV', status: 'Pending', at: '17 Nov 2026' },
  { id: 'd4', kind: 'required', name: 'Bank Statement', status: 'Approved', at: '18 Nov 2026' },
  { id: 'd5', kind: 'required', name: 'Medical Certificate', status: 'Rejected', at: '19 Nov 2026', why: 'The scan is not readable' },
];
const OTHER: DocumentsTabItem[] = [
  { id: 'x1', kind: 'provided', name: 'Visa checklist', status: 'Visible', by: 'Saeed Gamal', at: '20 Nov 2026' },
  { id: 'x2', kind: 'requested', name: 'Birth certificate', status: 'Uploaded', at: '21 Nov 2026', upBy: 'Saeed Gamal' },
  { id: 'x3', kind: 'requested', name: 'Police clearance', status: 'Not uploaded', rem: '22 Nov 2026' },
];
/** Required by the program: each document with its status. */
export const Required: Story = { args: { first: 'Malak', tab: 'Required', items: REQ, requiredCount: 5, otherCount: 3 } };
/** Other documents: provided to the participant and requested from them. */
export const Other: Story = { args: { first: 'Malak', tab: 'Other', items: OTHER, requiredCount: 5, otherCount: 3 } };
/** Other documents, none yet. */
export const OtherEmpty: Story = { args: { first: 'Malak', tab: 'Other', items: [], requiredCount: 5, otherCount: 0 } };
/** A lead that is not enrolled has no documents. */
export const NoDocuments: Story = { args: { first: 'Malak', tab: 'Required', items: [], requiredCount: 0, otherCount: 0, noDocuments: true } };
/** Other documents: the prototype's participant has one provided document. */
export const OtherOneProvided: Story = { args: { first: 'Omar', tab: 'Other', items: [{ id: 'XP0', kind: 'provided', name: 'Contract', status: 'Visible', by: 'Saad Mohamed', at: '18 Nov 2026' }], requiredCount: 5, otherCount: 1 } };
