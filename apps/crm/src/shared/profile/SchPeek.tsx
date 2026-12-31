import { useSideNotes } from './useSideNotes';
import { useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { applicationCards, type ApplicationCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from './useCopyToast';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { useResource, type ResourceKey } from '@crm/data';

/** `sa-profiles__sch` (`packages/mocks/scripts/extract-sa-sch-profiles.py`): header fields and the four cards of every school application (`SS…`). */
interface SchProfilesFile {
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; major: string; school: string };
    a: ApplicationCardsData['application']; s: ApplicationCardsData['school']; notes: Omit<ApplicationCardsData['notes'], 'openTasks'> & { openTasks?: string }; logs: ApplicationCardsData['logs'] }>;
}

/** The side panel of a school application (`pvHtml`, kind `sch`): the student, the school under the code, Major; cards Application, School, Notes, Logs. Previous / Next over `ids`, Close. */
export function SchPeek({ id, ids, onChange, onClose }: { id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource('sa-profiles__sch' as ResourceKey);
  const rec = (file.data as unknown as SchProfilesFile | undefined)?.rows[id];
  if (!rec) return null;
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: SchProfilesFile['rows'][string]; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const asg = useAssign('sa-sch', id, h.assigned || null);
  const fu = useSideNotes(id, { ...rec.notes, openTasks: undefined });
  const cards = useMemo(() => applicationCards({ application: rec.a, school: rec.s, notes: fu.notes, logs: rec.logs }), [rec, fu.notes]);
  const i = Math.max(0, ids.indexOf(id));
  return (
    <>
      <SideProfile kind="application" name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} school={h.school} major={h.major}
        position={i + 1} total={ids.length} cards={cards} onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = '#sa/school-applications'; }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {chat ? <PeekChat id={id} name={h.name} assigned={asg.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {asg.toast}
      {fu.ui}
      {copy.toast}
    </>
  );
}
