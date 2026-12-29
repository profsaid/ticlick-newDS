import { useState } from 'react';
import { DocumentViewer, type ViewerDocument } from '@/components/organisms/DocumentViewer/DocumentViewer';
import { UploadDialog } from '@/components/organisms/UploadDialog';
import { useResource, type ResourceKey } from '@crm/data';
import { editRec, useRecEdits } from '@crm/shared/table/fc';
import { toast } from '@crm/shared/toast/toast';

/** Session edits of the Study Abroad documents: one place for the Documents table, its viewer and the student profile. */
export const SA_DOC_SCOPE = 'doc:#sa/documents';
/** The prototype's "today" for document dates (`daysAgo(0)`). */
export const SA_DOC_TODAY = '24 Nov 2026';
const ORDER = ['Passport', 'Photo', 'CV', 'Bank Statement', 'Medical Certificate'];
const REJ = ['Photo is blurry', 'Expired passport', 'Wrong file uploaded'];

export type SaDocBase = { name: string; status: string; at?: string; ver?: number };
type Edit = { s: ViewerDocument['status']; why?: string; at?: string; rem?: string; ver?: number };

/** Days since a pending document was uploaded (prototype `saDocsSeed`). */
export const saPendingAge = (id: string, doc: string) => {
  const i = Math.max(0, ORDER.indexOf(doc));
  return (Number(id.replace(/\D/g, '')) + i * 3) % 7 < 3 ? 1 + i : 2;
};

/** What the seeded record carries besides the status (prototype `saDocsSeed`): dates, rejection reason, earlier version. */
function seed(id: string, d: SaDocBase): ViewerDocument {
  const i = Math.max(0, ORDER.indexOf(d.name));
  const v = (Number(id.replace(/\D/g, '')) + i * 3) % 7;
  const second = d.status === 'Pending' && (d.ver ?? (v === 6 ? 2 : 0)) === 2;
  const at = d.at || (d.status === 'Rejected' ? '22 Nov 2026' : d.status === 'Pending' ? `${24 - saPendingAge(id, d.name)} Nov 2026` : undefined);
  return {
    name: d.name, status: d.status as ViewerDocument['status'], at,
    ...(d.status === 'Approved' ? { okBy: 'Saeed Gamal' } : {}),
    ...(d.status === 'Rejected' ? { why: 'Expired passport' } : {}),
    ...(second ? { ver: 2, prevWhy: REJ[i % 3], prevAt: '15 Nov 2026' } : {}),
  };
}

/** The student's required documents with this session's decisions applied. */
export function useSaDocs(id: string, base: SaDocBase[]): ViewerDocument[] {
  const edits = useRecEdits(SA_DOC_SCOPE)[id];
  return base.map((b) => {
    const d = seed(id, b), e = edits?.[b.name] as Edit | undefined;
    if (!e) return d;
    return { ...d, status: e.s, why: e.why, at: e.at ?? (e.rem ? d.at : SA_DOC_TODAY), rem: e.rem, ver: e.ver, ...(e.s === 'Approved' ? { okBy: 'Saeed Gamal' } : {}) };
  });
}

/** The document review dialog on a Study Abroad student (prototype `docViewer(r, d)` for `S.T.saApps`). */
export function SaDocViewer({ id, doc, docs: base, reject = false, onClose }: { id: string; doc: string; docs: SaDocBase[]; reject?: boolean; onClose: () => void }) {
  const file = useResource('sa-profiles__apps' as ResourceKey);
  const h = (file.data as unknown as { rows: Record<string, { h: { name: string; code: string; stage: string; schools: unknown[] } }> } | undefined)?.rows[id]?.h;
  const docs = useSaDocs(id, base);
  const [current, setCurrent] = useState(doc);
  const [up, setUp] = useState(false);
  if (!h) return null;
  const first = h.name.split(' ')[0];
  const n = h.schools.length;
  const cur = docs.find((d) => d.name === current) ?? docs[0];
  const change = (name: string, value: Edit, msg: string) => { const undo = editRec(SA_DOC_SCOPE, id, name, value); toast(msg, undo); };
  if (up) {
    return <UploadDialog participant={h.name} doc={current} documents={docs.map((d) => ({ name: d.name, status: d.status }))} onClose={onClose}
      onUpload={(r) => { onClose(); if (r.other) toast(`${r.document} uploaded · ${r.privacy === 'Visible' ? `visible to ${first}` : 'internal only'}`); else change(r.document, { s: 'Approved' }, `${r.document} uploaded for ${first}`); }} />;
  }
  return (
    <DocumentViewer key={current} participant={{ id, name: h.name, code: h.code, program: `${n} school program${n === 1 ? '' : 's'}`, stage: h.stage }}
      documents={docs} current={current} reject={reject} onNavigate={setCurrent} onClose={onClose}
      onApprove={(name, next) => {
        change(name, { s: 'Approved' }, `${name} approved`);
        const after = next ? docs.slice(docs.findIndex((d) => d.name === name) + 1).find((d) => d.status === 'Pending') : undefined;
        if (after) setCurrent(after.name); else onClose();
      }}
      onReject={(name, why, notify) => { change(name, { s: 'Rejected', why }, `${name} ${cur.status === 'Approved' ? 'approval revoked' : 'rejected'}${notify ? ` — ${first} was notified` : ''}`); onClose(); }}
      onRemind={(name) => change(name, { s: 'Not uploaded', rem: SA_DOC_TODAY }, `Reminder sent to ${first}`)}
      onUpload={(name) => { setCurrent(name); setUp(true); }}
      onDownload={(name) => toast(`Downloading ${name.replace(/ /g, '_')}_${first}.${name === 'Photo' ? 'jpg' : 'pdf'}`)} />
  );
}
