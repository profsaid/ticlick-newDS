import { useSideNotes } from '@crm/shared/profile/useSideNotes';
import { useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from '@crm/shared/profile/useCopyToast';
import { PeekChat } from '@crm/shared/profile/PeekChat';
import { useAssign } from '@crm/shared/profile/useAssign';
import { useResource, type ResourceKey } from '@crm/data';

/** `sa-profiles__schools` / `__majors` (`packages/mocks/scripts/extract-sa-catalog-peek.py`): the sample student data the prototype puts in the side panel of a school or a major. */
interface CatalogProfilesFile {
  rows: Record<string, { h: { name: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string }; c: ParticipantCardsData }>;
}
type Rows = CatalogProfilesFile['rows'];

/** The side panel opened by a school or major name. Previous / Next over `ids`, Close. */
export function CatalogPeek({ source, id, ids, onChange, onClose }: { source: 'schools' | 'majors'; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource(`sa-profiles__${source}` as ResourceKey);
  const rows = (file.data as unknown as CatalogProfilesFile | undefined)?.rows;
  if (!rows?.[id]) return null;
  return <Panel key={id} rec={rows[id]} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: Rows[string]; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false);
  const asg = useAssign('sa-catalog', id, h.assigned || null);
  const fu = useSideNotes(id, rec.c.notes);
  const cards = useMemo(() => participantCards({ ...rec.c, notes: fu.notes }, { onCopy: copy.onCopy }), [rec, fu.notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = Math.max(0, ids.indexOf(id));
  return (
    <>
      <SideProfile kind="participant" statusHidden name={h.name} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        participant={{ program: h.program, stage: h.stage }} position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = '#sa/profile'; }} onOpenCard={() => { window.location.hash = '#sa/profile'; }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {chat ? <PeekChat id={id} name={h.name} assigned={asg.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {asg.toast}
      {fu.ui}
      {copy.toast}
    </>
  );
}
