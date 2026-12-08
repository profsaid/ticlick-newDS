import type { ComponentProps } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { DocumentRow } from '@/components/molecules/DocumentRow';
import type { DocumentRowOp } from '@/components/molecules/DocumentRow';
import { EmptyState } from '@/components/molecules/EmptyState';
import { PillTabs } from '@/components/molecules/PillTabs';

/** A row of the Documents tab: the props of `DocumentRow` plus an id. */
export type DocumentsTabItem = Omit<ComponentProps<typeof DocumentRow>, 'first' | 'onOp'> & { id: string };
export interface DocumentsTabProps {
  /** First name: "Requested from Malak". */
  first: string;
  /** Selected pill. */
  tab: 'Required' | 'Other';
  onTabChange?: (tab: 'Required' | 'Other') => void;
  /** Rows of the selected pill. */
  items: DocumentsTabItem[];
  /** Counts on the two pills. */
  requiredCount: number;
  otherCount: number;
  /** The record has no documents at all (a lead that is not enrolled): the whole tab is the empty card. */
  noDocuments?: boolean;
  onRequest?: () => void;
  onUpload?: () => void;
  onOp?: (id: string, op: DocumentRowOp) => void;
  onInfo?: (id: string) => void;
}

/** Documents tab (`docsBlock`): Required by the program / Other documents pills; "Other" has the Request a document and Upload a document buttons. */
export function DocumentsTab({ first, tab, onTabChange, items, requiredCount, otherCount, noDocuments, onRequest, onUpload, onOp, onInfo }: DocumentsTabProps) {
  if (noDocuments) {
    return (
      <>
        <h2 className="text-xl font-medium text-grey-1000">Documents</h2>
        <div className="card !rounded-xl mt-4"><EmptyState title="No documents yet" description="Documents appear here once the lead is enrolled in a program." /></div>
      </>
    );
  }
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-medium text-grey-1000">Documents</h2>
        {tab === 'Other' ? (
          <div className="flex gap-2">
            <button type="button" className="btn btn-w h-10 px-3 !text-sm gap-1.5" onClick={onRequest}><Icon name="v:plus" size={16} />Request a document</button>
            <button type="button" className="btn btn-p h-10 px-4 !text-sm gap-1.5" onClick={onUpload}>Upload a document</button>
          </div>
        ) : null}
      </div>
      <PillTabs className="mt-4" tabs={[{ label: 'Required by the program', value: 'Required', count: requiredCount }, { label: 'Other documents', value: 'Other', count: otherCount }]} value={tab} onChange={(v) => onTabChange?.(v as 'Required' | 'Other')} />
      <div className="flex flex-col gap-3 mt-4">
        {items.length ? items.map(({ id, ...d }) => <DocumentRow key={id} first={first} {...d} onOp={(op) => onOp?.(id, op)} onInfo={() => onInfo?.(id)} />)
          : <div className="card !rounded-xl"><EmptyState title="No other documents" description={`Upload a document for ${first} (with who can see it), or request one only from ${first}.`} /></div>}
      </div>
    </>
  );
}
