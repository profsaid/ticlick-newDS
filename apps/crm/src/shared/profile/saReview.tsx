import { useMemo, useState, useSyncExternalStore } from 'react';
import { ApplicationReviewPeek, type ReviewStatus } from '@/components/organisms/ApplicationReviewPeek';
import { RejectDialog } from '@/components/organisms/RejectDialog';
import { BigToast } from '@/components/molecules/BigToast';
import { useResource, type ResourceKey } from '@crm/data';

/** Review decisions taken in this session (prototype `saApprove` / `saReject`: `r.status`, `reviewBy`, `reviewAt`, `rejWhy`). */
export interface SaDecision { status: 'Approved' | 'Rejected'; by: string; at: string; why?: string }
let decisions: Record<string, SaDecision> = {};
const subs = new Set<() => void>();
const set = (id: string, d: SaDecision | undefined) => { const n = { ...decisions }; if (d) n[id] = d; else delete n[id]; decisions = n; subs.forEach((f) => f()); };
export const useSaDecisions = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => decisions);

/** `sa-review__apps` (`packages/mocks/scripts/extract-sa-review.py`): what the review peek shows for each student record (`SA…`). */
interface ReviewRec {
  status: ReviewStatus; code: string; enrolled: string; by: string; at: string; why: string;
  L: { id: string; major: string; school: string; country: string; level: string; status: string; wait: boolean; intake: string; ch: string; fee: string }[];
  A: [string, [string, string][], 'Core' | 'Program'][];
  D: [string, string][];
}
const BY = 'Saeed Gamal', TODAY = '24 Nov 2026' /* prototype `daysAgo(0)` */, APPROVED_AT = '19 Nov 2026' /* `daysAgo(5)` */;

/** The review peek (prototype `saPeek`) with Approve / Reject (`saApprove`, `saRejectDlg`) and the toast with Undo. Mounted once on the Applications page; `request` opens it. */
export function SaReviewLayer({ listIds, request, onClose }: { listIds: string[]; request: { id: string; school?: string } | null; onClose: () => void }) {
  const file = useResource('sa-review__apps' as ResourceKey, { enabled: !!request });
  const rows = (file.data as unknown as { rows: Record<string, ReviewRec> } | undefined)?.rows;
  const dec = useSaDecisions();
  const [cur, setCur] = useState<{ id: string; school?: string } | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [toast, setToast] = useState<null | { message: string; sub: string; undo: () => void }>(null);
  const [seen, setSeen] = useState(request);
  if (request !== seen) { setSeen(request); setCur(request); }
  const statusOf = (id: string): ReviewStatus => dec[id]?.status ?? rows?.[id]?.status ?? 'Pending';
  const pending = useMemo(() => (rows ? listIds.filter((id) => rows[id] && statusOf(id) === 'Pending') : []), [rows, listIds, dec]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = cur && rows?.[cur.id] ? cur : null;
  const r = shown ? rows![shown.id] : null;
  const name = (id: string) => rows?.[id]?.A[0][1][0][1] ?? '';
  const first = r ? Math.max(0, r.L.findIndex((u) => u.id === shown!.school)) : 0;
  const [chip, setChip] = useState<{ id: string; i: number } | null>(null);
  const i = r && chip?.id === shown!.id ? chip.i : first;
  const pos = shown ? pending.indexOf(shown.id) : -1;
  const go = (id: string) => { setChip(null); setCur({ id }); };
  const approve = () => {
    if (!shown || !r) return;
    const id = shown.id, nx = pending[pos + 1] ?? pending[pos - 1];
    set(id, { status: 'Approved', by: BY, at: TODAY });
    setToast({ message: `${name(id)} approved · ${r.L.length} school application${r.L.length === 1 ? '' : 's'} can be sent`, sub: '', undo: () => set(id, undefined) });
    if (nx && nx !== id) go(nx); else onClose();
  };
  const reject = (why: string) => {
    if (!shown || !r) return;
    const id = shown.id, nx = pending[pos + 1] ?? pending[pos - 1];
    set(id, { status: 'Rejected', by: BY, at: TODAY, why });
    setRejecting(false);
    setToast({ message: `${name(id)} rejected · student notified`, sub: '', undo: () => set(id, undefined) });
    if (nx && nx !== id) go(nx); else onClose();
  };
  const d = shown ? dec[shown.id] : undefined;
  const status = shown ? statusOf(shown.id) : 'Pending';
  return (
    <>
      {shown && r ? (
        <ApplicationReviewPeek name={name(shown.id)} code={r.code} submitted={r.enrolled || '—'} status={status}
          decision={status === 'Approved' ? `Approved by ${d?.by || r.by || BY} · ${d?.at || r.at || APPROVED_AT}` : status === 'Rejected' ? `Rejected · ${d?.why || r.why || 'Does not meet requirements'}` : undefined}
          schools={r.L.map((u) => ({ id: u.id, major: u.major, school: u.school, country: u.country, level: u.level, status: u.status, awaiting: u.wait, intake: u.intake, channel: u.ch, fee: u.fee }))} schoolIndex={i}
          sections={r.A.map(([title, rows2, tag]) => ({ title, tag, rows: rows2 }))} documents={r.D.map(([n, s]) => ({ name: n, status: s }))}
          position={pending.length && status === 'Pending' && pos >= 0 ? { index: pos, total: pending.length } : undefined}
          onPrev={() => { const n = pending[pos - 1]; if (n) go(n); }} onNext={() => { const n = pending[pos + 1]; if (n) go(n); }}
          onSchoolChange={(k) => setChip({ id: shown.id, i: k })} onOpenFull={() => { onClose(); window.location.hash = `#profile/${shown.id}`; }} onClose={onClose}
          onReject={() => setRejecting(true)} onApprove={approve} />
      ) : null}
      {rejecting && shown && r ? <RejectDialog open name={name(shown.id)} applications={r.L.length} onReject={(x) => reject(x.reason)} onClose={() => setRejecting(false)} /> : null}
      {toast ? <BigToast message={toast.message} sub={toast.sub || undefined} onUndo={() => { toast.undo(); setToast(null); }} onClose={() => setToast(null)} /> : null}
    </>
  );
}
