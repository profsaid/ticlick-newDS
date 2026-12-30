import { useMemo, useState } from 'react';
import { SideProfile } from '@/components/organisms/SideProfile';
import { participantCards, type ParticipantCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from './useCopyToast';
import { useAppStatusMenu } from './useAppStatusMenu';
import { useFollowUpDone } from './useFollowUpDone';
import { PeekChat } from './PeekChat';
import { useAssign } from './useAssign';
import { profileHash } from './profileTab';
import { useResource, type ResourceKey } from '@crm/data';
import { slugOf } from '@crm/shared/status/paxStatus';
import { usePlEdits } from '@crm/shared/placements/status';
import { PlacementStatusCell } from '@crm/shared/placements/PlacementStatusCell';

/** `ce-app-profiles__<program>` (`packages/mocks/scripts/extract-ce-app-profiles.py`): header fields and card data of every application row (`CA…`) of a Cultural Exchange program. */
interface AppProfilesFile {
  program: string;
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; partner: string; program: string; stage: string }; c: ParticipantCardsData }>;
}
type Rec = AppProfilesFile['rows'][string];

/** The side panel of an application row (`pvHtml`, kind `app`: Applications and All Participants): the participant panel without the status tag, with the stage bar and a read-only Main Info. Previous / Next over `ids`, Close. */
export function AppPeek({ program, id, ids, onChange, onClose }: { program: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const file = useResource(`ce-app-profiles__${slugOf(program)}` as ResourceKey);
  const rec = (file.data as unknown as AppProfilesFile | undefined)?.rows[id];
  if (!rec) return null;
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} />;
}

function Panel({ rec, id, ids, onChange, onClose }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const asg = useAssign('app', id, h.assigned || null);
  const fu = useFollowUpDone(id, rec.c.notes);
  const app = useAppStatusMenu(h.program, id, rec.c.application?.status, h.name, h.partner);
  const plEdit = usePlEdits(h.program)[id]?.e;
  const cards = useMemo(() => participantCards({ ...rec.c, pv: plEdit?.pv ?? rec.c.pv, notes: fu.notes, application: rec.c.application && app.status ? { ...rec.c.application, status: app.status } : rec.c.application }, { placementCell: rec.c.pv ? <PlacementStatusCell program={h.program} id={id} name={h.name} base={rec.c.pv} /> : undefined, onCopy: copy.onCopy, onAppStatus: app.onAppStatus, appStatusTip: app.tip, /* the empty cards' add buttons open the card on the full profile (`pvGo`) */ onCreateResume: () => { window.location.hash = profileHash(id, 'Resume'); }, onAddPlacement: () => { window.location.hash = profileHash(id, 'Placements'); }, onAddAppointment: () => { window.location.hash = profileHash(id, 'Appointments'); }, onAddFlight: () => { window.location.hash = profileHash(id, 'Flights info'); } }), [rec, fu.notes, app.status, app.tip, plEdit]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = Math.max(0, ids.indexOf(id));
  return (
    <>
      <SideProfile kind="participant" statusHidden name={h.name} code={h.code} email={h.email} phone={h.phone} assigned={asg.assigned} onAssignedChange={asg.onChange} partner={h.partner}
        participant={{ program: h.program, stage: h.stage }} position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#profile/${id}`; }} onOpenCard={(card) => { window.location.hash = profileHash(id, card); }} onSendMessage={() => setChat((c) => !c)} chatOpen={chat} onCopy={copy.onCopy} />
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {app.ui}
      {fu.ui}
      {asg.toast}
      {copy.toast}
    </>
  );
}
