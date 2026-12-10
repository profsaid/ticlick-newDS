import { useEffect, useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import type { ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import { useCopyToast } from './useCopyToast';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { profileHash } from './profileTab';
import { usePaxRecord, requestStatus, slugOf } from '@crm/shared/status/paxStatus';
import type { ProgramRecord } from '@crm/shared/status/useStatusFlow';
import { useResource, type ResourceKey } from '@crm/data';

/** `ce-profiles__<program>` (`packages/mocks/scripts/extract-ce-profiles.py`): header fields and card data of every participant of a Cultural Exchange program. */
interface ProfilesFile {
  program: string;
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string; pstat: string; exit: ExitRecord | null; arch: boolean; wreq: WithdrawalRequest | null; done?: { at: string; by: string } | null }; c: ParticipantCardsData }>;
}
export { slugOf };

type Rec = ProfilesFile['rows'][string];

/** The participant side panel (`pvHtml`, kind `pax`) of a Cultural Exchange record: header, the twelve cards, the status menu (Complete / Exit / Move back / Archive, with Undo), Previous / Next over `ids`, Close. */
export function ParticipantPeek({ program, id, ids, onChange, onClose }: { program: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource(`ce-profiles__${slugOf(program)}` as ResourceKey);
  const rec = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  if (!rec) return null;
  /* keyed by id: the panel of each record starts from its saved status while it walks Previous / Next */
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const asg = useAssign(h.program, id, h.assigned || null);
  const cards = useMemo(() => participantCards(rec.c, { onCopy: copy.onCopy }), [rec]); // eslint-disable-line react-hooks/exhaustive-deps
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const base: ProgramRecord = { id, name: h.name, program: h.program, stage: h.stage, status: h.pstat as ProgramStatus, exit: h.exit, done: h.done ?? null, archived: h.arch, withdrawalRequest: h.wreq };
  const r = usePaxRecord(h.program, id) ?? base /* saved in this session: the table rows, tabs and counters read the same record */;
  const i = Math.max(0, ids.indexOf(id));
  useEffect(() => { if (r.deleted) onClose(); }, [r.deleted]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <SideProfile kind="participant" name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        status={r.status} exit={r.exit} archived={r.archived} withdrawalRequested={!!r.withdrawalRequest} statusMenuOpen={!!menu} onOpenStatusMenu={setMenu}
        participant={{ program: h.program, stage: h.stage }} position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#profile/${id}`; }} onOpenCard={(card) => { window.location.hash = profileHash(id, card); }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {menu ? <ParticipantStatusMenu open anchor={menu} status={r.status} program={r.program} exit={r.exit} done={r.done} archived={r.archived} withdrawalRequest={r.withdrawalRequest} onClose={() => setMenu(null)} onSelect={(a) => requestStatus(r, a)} /> : null}
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {asg.toast}
      {copy.toast}
    </>
  );
}
