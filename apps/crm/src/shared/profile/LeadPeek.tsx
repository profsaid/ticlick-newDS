import { useMemo, useState } from 'react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { Toast } from '@/components/molecules/Toast';
import { SideProfile } from '@/components/organisms/SideProfile';
import { leadCards, type LeadCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from './useCopyToast';
import { useQueryClient } from '@tanstack/react-query';
import { useResource, resourceKey, type ResourceKey } from '@crm/data';

/** `lead-profiles` (`packages/mocks/scripts/extract-lead-profiles.py`): header fields and card data of every Leads row (`L…`) and Follow-ups row (`FU…`). */
interface ProfilesFile {
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; source: string; status: string; rank: string }; c: LeadCardsData }>;
}

const STATUSES = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
const RANKS = ['Hot', 'Warm', 'Cold'];
type Rec = ProfilesFile['rows'][string];

/** The lead side panel (`pvHtml`, kind `lead`) of a Leads or Follow-ups row: header with Status • Rank (editable, toast with Undo), the eight cards, Previous / Next over `ids`, Close, Open full profile. */
export function LeadPeek({ id, ids, onChange, onClose }: { id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource('lead-profiles' as ResourceKey);
  const rec = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  if (!rec) return null;
  /* keyed by id: every record keeps its own edits while the panel walks Previous / Next */
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const cards = useMemo(() => leadCards(rec.c, { onCopy: copy.onCopy }), [rec]); // eslint-disable-line react-hooks/exhaustive-deps
  const [lead, setLead] = useState({ status: h.status, rank: h.rank });
  const [menu, setMenu] = useState<{ field: 'status' | 'rank'; anchor: HTMLElement } | null>(null);
  const [toast, setToast] = useState<{ message: string; undo: typeof lead } | null>(null);
  const i = Math.max(0, ids.indexOf(id));
  const qc = useQueryClient();
  /* the table row follows (same query cache as Ask Tia's writes); a follow-up row only has the rank */
  const sync = (next: typeof lead) => {
    const resource = id.startsWith('FU') ? 'followups' : 'leads';
    const key = resourceKey(resource as ResourceKey);
    qc.setQueryDefaults(key, { staleTime: Infinity });
    qc.setQueryData<Record<string, unknown>[]>(key, (old) => old?.map((r) => (r.id === id ? { ...r, rank: next.rank, ...(resource === 'leads' ? { status: next.status } : {}) } : r)));
  };
  const pick = (v: string) => {
    if (!menu || v === lead[menu.field]) return;
    setToast({ message: `${menu.field === 'status' ? 'Status' : 'Rank'} changed to ${v}`, undo: lead });
    const next = { ...lead, [menu.field]: v };
    setLead(next); sync(next);
  };
  return (
    <>
      <SideProfile kind="lead" name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={h.assigned || null} source={h.source}
        lead={lead} enrolledPrograms={rec.c.enrolledIn.length} onOpenLeadField={(field, anchor) => setMenu({ field, anchor })}
        position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onOpenCard={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onCopy={copy.onCopy} />
      {menu ? <DropdownMenu open anchor={menu.anchor} items={menu.field === 'status' ? STATUSES : RANKS} current={lead[menu.field]} field={menu.field === 'status' ? 'status' : 'rank'} onPick={pick} onClose={() => setMenu(null)} /> : null}
      {copy.toast}
      {toast ? <Toast message={toast.message} open autoClose onUndo={() => { setLead(toast.undo); sync(toast.undo); setToast(null); }} onClose={() => setToast(null)} /> : null}
    </>
  );
}
