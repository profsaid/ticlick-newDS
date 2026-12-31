import { useSideNotes } from './useSideNotes';
import { useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import { linkRecord } from './ProfileTags';
import { useCopyToast } from './useCopyToast';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { useResource, type ResourceKey } from '@crm/data';

/** `sa-profiles__apps` (`SA…`: Applications, Documents) and `sa-profiles__track` (`ST…`: Tracker) — `packages/mocks/scripts/extract-sa-profiles.py`: header fields and card data of every Study Abroad student record. */
interface SaProfilesFile {
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string;
    schools: { major: string; school: string }[]; summary: { t: string; cls: string }; leadOf: { id: string; status: string; rank: string } | null; tags: { id: string; label: string }[] }; c: ParticipantCardsData }>;
}
type Rec = SaProfilesFile['rows'][string];

/** The side panel of a Study Abroad student (`pvHtml`, kind `app` on `sa/…` pages): major pills, "Going to …", the lead Status • Rank (Tracker), program tags, the Application card with the school applications. Previous / Next over `ids`, Close. */
export function SaPeek({ source, id, ids, onChange, onClose, onReview }: { source: 'apps' | 'track'; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; /** A school of the Application card was pressed: open the review peek on it (`saReview`). */ onReview?: (id: string, school: string) => void }) {
  const file = useResource(`sa-profiles__${source}` as ResourceKey);
  const rows = (file.data as unknown as SaProfilesFile | undefined)?.rows;
  if (!rows?.[id]) return null;
  return <Panel key={id} rows={rows} id={id} ids={ids} onChange={onChange} onClose={onClose} onReview={onReview} />;
}

function Panel({ rows, id, ids, onChange, onClose, onReview }: { rows: SaProfilesFile['rows']; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; onReview?: (id: string, school: string) => void }) {
  const [alt, setAlt] = useState<string | null>(null) /* a program tag chosen: the record of that program, the list position stays (`S.pv.alt`) */;
  const shown = alt && rows[alt] ? alt : id;
  const rec: Rec = rows[shown];
  linkRecord(shown);
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const asg = useAssign('sa', shown, h.assigned || null);
  const fu = useSideNotes(shown, rec.c.notes);
  const cards = useMemo(() => participantCards({ ...rec.c, notes: fu.notes }, { onCopy: copy.onCopy, onOpenSchoolApplication: (u) => onReview?.(shown, u) }), [rec, fu.notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = Math.max(0, ids.indexOf(id));
  return (
    <>
      <SideProfile kind="participant" statusHidden name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        participant={{ program: h.program, stage: h.stage }} schools={h.schools} schoolsSummary={h.summary.t ? { text: h.summary.t, cls: h.summary.cls } : undefined}
        leadOf={h.leadOf ?? undefined} programs={h.tags.length ? h.tags : undefined} currentProgramId={shown} onProgramSelect={(t) => { if (rows[t]) setAlt(t === id ? null : t); }}
        position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#sa/profile/${shown}`; }} onOpenCard={() => { window.location.hash = `#sa/profile/${shown}`; }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {chat ? <PeekChat id={shown} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {asg.toast}
      {fu.ui}
      {copy.toast}
    </>
  );
}
